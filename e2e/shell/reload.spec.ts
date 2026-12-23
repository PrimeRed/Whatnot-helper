// Acceptance line 5: after the extension reloads, nothing of the
// helper's own is left in the open page, and a load brings it back.
import { expect } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { follow, helpersOwn, MARK, openOn, test } from './with-helper';

test.describe('5. the extension reloads', () => {
  test('the helper leaves the open page, and a load brings it back', async ({ helper }) => {
    const page = await openOn(helper);
    const id = 'typeof chrome.runtime?.id';
    expect(await helper.inScript(page, id)).toBe('string');
    // So that the count below is known to find what the helper sets.
    await expect.poll(() => helpersOwn(page)).toBeGreaterThan(0);
    await helper.reload();
    await expect(helper.mark(page)).not.toHaveAttribute(MARK);
    await expect.poll(() => helpersOwn(page)).toBe(0);
    expect(await helper.inScript(page, id)).toBe('undefined');

    // Kept from here on, so that a mark set for a moment is seen too.
    await page.evaluate((mark) => {
      const seen: (string | null)[] = [];
      Reflect.set(window, 'marksSeen', seen);
      new MutationObserver(() => seen.push(document.documentElement.getAttribute(mark))).observe(document.documentElement, { attributeFilter: [mark] });
    }, MARK);
    await follow(page);
    await expect(page).toHaveURL(addresses.elsewhere);
    await follow(page);
    await expect(page).toHaveURL(addresses.live);
    // What a script that still watched would have asked by now has its answer.
    await helper.inScript(page, 'new Promise((done) => requestIdleCallback(done)).then(() => null)');
    await expect(helper.mark(page)).not.toHaveAttribute(MARK);
    expect(await page.evaluate(() => Reflect.get(window, 'marksSeen') as unknown)).toEqual([]);
    expect(await helpersOwn(page)).toBe(0);

    await page.reload();
    await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
  });
});
