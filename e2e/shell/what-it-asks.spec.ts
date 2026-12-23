// Acceptance line 2: the built manifest asks for whatnot.com alone
// (D14), and what it does not ask for does not work.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { built } from './loaded';
import { FAR, openOn, test } from './with-helper';

const read = async (file: string): Promise<unknown> => JSON.parse(await readFile(file, 'utf8'));

/** Asks for an address, and says how that ended. */
const fetched = (address: string) => `fetch(${address}).then((answer) => answer.status, () => 'failed')`;

/** Does something in the background part, and gives the rule by which Chrome's policy stopped it. */
const stopped = (what: string) => `new Promise((done) => {
  addEventListener('securitypolicyviolation', ({ effectiveDirective, blockedURI }) => done([effectiveDirective, blockedURI]), { once: true });
  ${what};
})`;

test.describe('2. it asks for whatnot.com alone', () => {
  test('the manifest has what the design says, and no more', async () => {
    const { version } = (await read(new URL('../../package.json', import.meta.url).pathname)) as { version: string };
    expect(await read(join(built, 'manifest.json'))).toEqual({
      manifest_version: 3,
      name: 'Whatnot-helper',
      version,
      host_permissions: ['https://www.whatnot.com/*'],
      permissions: ['storage'],
      background: { service_worker: 'background.js' },
      content_scripts: [{ matches: ['https://www.whatnot.com/*'], js: ['content-scripts/content.js'] }],
      content_security_policy: { extension_pages: "script-src 'self'; object-src 'self'; connect-src 'self'" },
    });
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
