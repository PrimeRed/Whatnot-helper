// Acceptance line 7: on Chromium, the storage is closed to the page's
// script and kept over a restart.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';
import { built, type Loaded } from './loaded';
import { openOn, test } from './with-helper';

const NOT_ALLOWED = /Access to storage is not allowed from this context/;
const held = (helper: Loaded, key: string) => helper.inBackground(`chrome.storage.local.get('${key}').then((all) => all['${key}'] ?? null)`);
const readByScript = (helper: Loaded, page: Page) =>
  helper.inScript(page, "chrome.storage.local.get(null).then((all) => Object.keys(all), (error) => error.message)");

/** Until the start has closed the area and tidied it. */
async function tidied(helper: Loaded): Promise<void> {
  const { version } = JSON.parse(await readFile(join(built, 'manifest.json'), 'utf8')) as { version: string };
  await expect.poll(() => held(helper, 'item:store.tidied')).toEqual({ version: 1, value: version });
}

test.describe("7. the storage is the background part's", () => {
  test('a start tidies the area, and the script may not read it', async ({ helper }) => {
    await tidied(helper);
    expect(await readByScript(helper, await openOn(helper))).toMatch(NOT_ALLOWED);
  });

  test("the page's script holds no code that opens it (D13)", async () => {
    const code = (file: string) => readFile(join(built, file), 'utf8');
    // Both are read, so that the words looked for are the build's own.
    expect(await code('background.js')).toContain('storage.local');
    expect(await code('content-scripts/content.js')).not.toContain('storage.local');
  });

  test('a restart keeps what is in it, and it is closed again', async ({ helper }) => {
    await tidied(helper);
    await helper.inBackground("chrome.storage.local.set({ 'made-up.key': 'kept' })");
    const next = await helper.again();
    expect(await held(next, 'made-up.key')).toBe('kept');
    expect(await readByScript(next, await openOn(next))).toMatch(NOT_ALLOWED);
    await next.close();
  });

  test('the next profile holds nothing of the last one', async ({ helper, load }) => {
    await helper.inBackground("chrome.storage.local.set({ 'made-up.key': 'kept' })");
    expect(await held(helper, 'made-up.key')).toBe('kept');
    const next = await load();
    await tidied(next);
    expect(await held(next, 'made-up.key')).toBeNull();
  });
});
