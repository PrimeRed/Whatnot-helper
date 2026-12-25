// Acceptance line 1: loaded in Chrome, the helper starts on Whatnot's
// seller live page and on no other page.
import { expect } from '@playwright/test';
import { addresses, standard } from '../../fakes/whatnot/index';
import { make, OWN } from './small-make';
import { FAR, follow, MARK, openAt, openOn, test } from './with-helper';

test.describe('1. it starts on the seller live page and nowhere else', () => {
  test('a tab at the live screen gets the mark', async ({ helper }) => {
    const page = await openAt(helper, addresses.live);
    await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
    expect(helper.fake.refused()).toEqual([]);
  });

  // The owner's first try, on a real show: the page threw out what it
  // did not put there as it finished loading.
  test('when the page puts a new root in place of the old one, the mark comes back, and leaves with the live screen', async ({ helper }) => {
    const page = await openOn(helper);
    await page.evaluate(() => {
      const old = document.documentElement;
      const fresh = document.createElement('html');
      fresh.append(...old.querySelectorAll(':scope > head, :scope > body'));
      old.replaceWith(fresh);
    });
    await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
    await follow(page);
    await expect(page).toHaveURL(addresses.elsewhere);
    await expect(helper.mark(page)).not.toHaveAttribute(MARK);
  });

  for (const [where, address] of [
    ['the other screen', addresses.elsewhere],
    ["the host's first page", 'https://www.whatnot.com/'],
    ["the viewers' page of a show", 'https://www.whatnot.com/live/made-up-show'],
  ] as const) {
    test(`a tab at ${where} has the script's world and no mark`, async ({ helper }) => {
      const page = await openAt(helper, address);
      // An ask of the test's own comes back after any that the script
      // sent as it started: a mark would be there by then.
      expect(await helper.inScript(page, "chrome.runtime.sendMessage({ kind: 'shell.hello' })")).toEqual({ ok: false, reason: { kind: 'refused', why: 'sender' } });
      await expect(helper.mark(page)).not.toHaveAttribute(MARK);
    });
  }

  test('a tab at another host has no world of the script', async ({ helper }) => {
    await helper.context.route(`${FAR}/**`, (route) => route.fulfill({ contentType: 'text/html', body: '<title>Far</title>' }));
    const page = await openAt(helper, `${FAR}/dashboard/live/made-up-show`);
    await expect(page).toHaveTitle('Far');
    await expect(helper.inScript(page, '1')).rejects.toThrow(/no world of the helper's script/);
    await expect(helper.mark(page)).not.toHaveAttribute(MARK);
  });

  test('a line that the show adds is found from the world of the script', async ({ helper }) => {
    const page = await openOn(helper);
    const added = standard.happenings.flatMap((one) => (one.kind === 'say' && one.at > 0 ? [one] : []))[0];
    const text = added?.text ?? '';
    expect(text).not.toBe('');
    const found = () => helper.inScript(page, `document.body.textContent.includes(${JSON.stringify(text)})`);
    expect(await found()).toBe(false);
    await helper.fake.tab(page).to(added?.at ?? 0);
    expect(await found()).toBe(true);
  });

  test('a make that the test wrote is what the script finds in the page', async ({ helper, load }) => {
    const count = `document.querySelectorAll('${OWN}').length`;
    expect(await helper.inScript(await openOn(helper), count)).toBe(0);
    const made = await load({ make });
    expect(await made.inScript(await openOn(made), count)).toBe(1);
  });
});
