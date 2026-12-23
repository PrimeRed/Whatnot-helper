// Acceptance line 6: on Chromium, the door lets in the helper's own
// script on a seller page and nobody else.
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { openAt, openOn, test } from './with-helper';

const hello = "chrome.runtime.sendMessage({ kind: 'shell.hello' })";

test.describe('6. who the door lets in', () => {
  test("the script's ask from the live screen is answered", async ({ helper }) => {
    const page = await openOn(helper);
    expect(await helper.inScript(page, hello)).toEqual({ ok: true, value: null });
  });

  test("the script's ask from the other screen is refused", async ({ helper }) => {
    const page = await openAt(helper, addresses.elsewhere);
    expect(await helper.inScript(page, hello)).toEqual({ ok: false, reason: { kind: 'refused', why: 'sender' } });
  });

  test('a second extension finds nobody listening', async ({ load }) => {
    const helper = await load({ beside: fileURLToPath(new URL('stranger', import.meta.url)) });
    const { context } = helper;
    const isStranger = (worker: { url(): string }) => worker.url().endsWith('/stranger.js');
    const stranger = context.serviceWorkers().find(isStranger) ?? (await context.waitForEvent('serviceworker', isStranger));
    const id = await helper.inBackground('chrome.runtime.id');
    const said = await stranger.evaluate(
      `chrome.runtime.sendMessage(${JSON.stringify(id)}, { kind: 'shell.hello' }).then((answer) => ({ answer }), (error) => error.message)`,
    );
    expect(said).toMatch(/Receiving end does not exist/);
    // The helper is there all the same, and answers its own script.
    await openOn(helper);
  });
});
