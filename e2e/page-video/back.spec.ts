// Acceptance line 3 of docs/modules/page-video.md: back on Whatnot's
// own screen, the video is where Whatnot had it.
import { expect } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { boxOf, expectGoesOn, listenTo, plays, stands, stateOf, test } from './with-video';

for (const [what, how] of [['the function it gave back is called', 'stop'], ['its life has ended', 'end']] as const) {
  test(`3. after ${what}, the \`video\` is as it was, and plays on`, async ({ page, helper }) => {
    const [state, box] = [await stateOf(page), await boxOf(page, 'video')];
    const heard = await listenTo(page, 'pause', 'emptied');
    await helper.place();
    expect(await stands(page)).toBe(true);
    expect(await boxOf(page, 'video')).not.toEqual(box);
    await helper[how]();
    expect(await stateOf(page)).toEqual(state);
    expect(await boxOf(page, 'video')).toEqual(box);
    await expectGoesOn(page);
    expect(await heard()).toEqual([]);
  });
}

test('3. after a move to the other screen nothing is left, and back again a new placing lifts the new `video`', async ({ page, helper }) => {
  await helper.place();
  expect(await stands(page)).toBe(true);
  const old = await page.evaluateHandle(() => document.querySelector('video'));
  await page.getByRole('banner').getByRole('link').click();
  await expect(page).toHaveURL(addresses.elsewhere);
  await expect.poll(() => page.evaluate(() => document.adoptedStyleSheets.length)).toBe(0);
  await expect(page.locator('[popover], [data-whatnot-helper-video]')).toHaveCount(0);
  expect(await old.evaluate((video) => video?.getAttributeNames().filter((name) => name === 'popover' || name.startsWith('data-')))).toEqual([]);

  await page.getByRole('banner').getByRole('link').click();
  await expect.poll(() => plays(page)).toBe(true);
  await helper.place();
  expect(await stands(page)).toBe(true);
  expect(await helper.heard()).toEqual([{ kind: 'video', placed: true, wide: 1080, high: 1920 }]);
});
