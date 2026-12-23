// Acceptance line 2: the built manifest asks for whatnot.com alone
// (D14), and what it does not ask for does not work.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { type Added, added } from './added';
import { built } from './loaded';
import { inOrder, type Manifest, withAdded } from './manifest';
import { FAR, openOn, test } from './with-helper';

const read = async (file: string) => JSON.parse(await readFile(file, 'utf8')) as Manifest;

/** Behaviour's table, row for row. It stays as it is: what a later module adds is a line of its own in added.ts. */
const table = (version: unknown): Manifest => ({
  manifest_version: 3,
  name: 'Whatnot-helper',
  version,
  host_permissions: ['https://www.whatnot.com/*'],
  permissions: ['storage'],
  background: { service_worker: 'background.js' },
  content_scripts: [{ matches: ['https://www.whatnot.com/*'], js: ['content-scripts/content.js'] }],
  content_security_policy: { extension_pages: "script-src 'self'; object-src 'self'; connect-src 'self'" },
});

/** Holds a manifest to the table, with these lines on top: no more, and no less. */
const holdsTo = (manifest: Manifest, lines: readonly Added[]) => {
  expect(inOrder(manifest)).toEqual(inOrder(withAdded(table(manifest.version), lines)));
};

/** Asks for an address, and says how that ended. */
const fetched = (address: string) => `fetch(${address}).then((answer) => answer.status, () => 'failed')`;

/** Does something in the background part, and gives the rule by which Chrome's policy stopped it. */
const stopped = (what: string) => `new Promise((done) => {
  addEventListener('securitypolicyviolation', ({ effectiveDirective, blockedURI }) => done([effectiveDirective, blockedURI]), { once: true });
  ${what};
})`;

test.describe('2. it asks for whatnot.com alone', () => {
  test('the manifest has what the design says, and no more', async () => {
    const manifest = await read(join(built, 'manifest.json'));
    const { version } = await read(new URL('../../package.json', import.meta.url).pathname);
    expect(manifest.version).toBe(version);
    holdsTo(manifest, added);
  });

  test("Whatnot's own world has no way to send to the helper", async ({ helper }) => {
    const page = await openOn(helper);
    expect(await page.evaluate("typeof chrome === 'undefined' ? 'undefined' : typeof chrome.runtime")).toBe('undefined');
  });

  test('a fetch of the background part to another address never leaves it', async ({ helper }) => {
    expect(await helper.inBackground(fetched("chrome.runtime.getURL('manifest.json')"))).toBe(200);
    expect(await helper.inBackground(fetched(`'${FAR}/v1'`))).toBe('failed');
    expect(await helper.inBackground(stopped(`fetch('${FAR}/v2').catch(() => undefined)`))).toEqual(['connect-src', `${FAR}/v2`]);
    expect(helper.fake.refused()).toEqual([]);
  });

  test('a socket of the background part to another address is stopped by the policy', async ({ helper }) => {
    const far = FAR.replace('https', 'wss');
    expect(await helper.inBackground(`new Promise((done) => {
      const socket = new WebSocket('${far}/one');
      socket.onopen = () => done('open');
      socket.onerror = () => done('failed');
    })`)).toBe('failed');
    expect(await helper.inBackground(stopped(`new WebSocket('${far}/two')`))).toEqual(['connect-src', `${far}/two`]);
  });

  test("a fetch from the script's world to another host is refused on the way", async ({ helper }) => {
    const page = await openOn(helper);
    expect(await helper.inScript(page, fetched(`'${FAR}/v1'`))).toBe('failed');
    expect(helper.fake.refused()).toEqual([`${FAR}/v1`]);
  });
});

test.describe('2. what a later module adds, on a made-up manifest and list', () => {
  const line = (adds: Added['adds']): Added => ({ by: 'made-up', decision: 'D0', adds });
  const alarms = line({ to: 'permissions', entry: 'alarms' });
  const unlimited = line({ to: 'permissions', entry: 'unlimitedStorage' });
  const near = line({ farSide: 'ws://near.elsewhere.example' });
  const far = line({ farSide: FAR });
  const page = line({ field: 'options_ui', value: { page: 'made-up.html' } });

  const plain = table('0.0.1');
  const calling = (sides: string): Manifest => ({
    ...plain,
    content_security_policy: { extension_pages: `script-src 'self'; object-src 'self'; connect-src 'self' ${sides}` },
  });

  const both = { ...plain, permissions: ['alarms', 'storage', 'unlimitedStorage'] };
  const later = { ...plain, optional_host_permissions: [`${FAR}/*`] };
  const paged = { ...plain, options_ui: { page: 'made-up.html' } };

  const right: [what: string, manifest: Manifest, lines: Added[]][] = [
    ['nothing added', plain, []],
    ['two permissions, in another order', both, [unlimited, alarms]],
    ['an entry on a list that the table has not', later, [line({ to: 'optional_host_permissions', entry: `${FAR}/*` })]],
    ['two far sides, in another order', calling(`${FAR} ws://near.elsewhere.example`), [near, far]],
    ['a field of its own', paged, [page]],
  ];
  for (const [what, manifest, lines] of right) {
    test(`it holds with ${what}`, () => {
      expect(() => {
        holdsTo(manifest, lines);
      }).not.toThrow();
    });
  }

  const wrong: [what: string, manifest: Manifest, lines: Added[], named: RegExp][] = [
    ['a permission is in neither', both, [alarms], /unlimitedStorage/],
    ['a permission is there twice', { ...plain, permissions: ['storage', 'storage'] }, [], /storage/],
    ['a list is in neither', later, [], /optional_host_permissions/],
    ['a far side is in neither', calling(FAR), [], /far\.elsewhere/],
    ['a field is in neither', paged, [], /options_ui/],
    ['the manifest lacks the permission of a line', plain, [alarms], /alarms/],
    ['the manifest lacks the far side of a line', calling(FAR), [far, near], /near\.elsewhere/],
    ['the manifest lacks the field of a line', plain, [page], /options_ui/],
    ['a field holds another value than its line', { ...plain, options_ui: { page: 'other.html' } }, [page], /other\.html/],
    ['a line sets a field of the table anew', { ...plain, background: {} }, [line({ field: 'background', value: {} })], /background is not one module's alone/],
    [
      'a line sets a whole list that several may add to',
      { ...plain, optional_permissions: ['alarms'] },
      [line({ field: 'optional_permissions', value: ['alarms'] })],
      /optional_permissions is not one module's alone/,
    ],
  ];
  for (const [what, manifest, lines, named] of wrong) {
    test(`it fails where ${what}`, () => {
      expect(() => {
        holdsTo(manifest, lines);
      }).toThrow(named);
    });
  }
});
