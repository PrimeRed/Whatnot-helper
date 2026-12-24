// Acceptance lines 5, 7, 9 and 10 of docs/modules/screen.md on the
// built helper: what is kept over a reload and a restart, and what is
// left when the show's page is.
import { expect, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { helperScreen, theSwitch } from './hands';
import { area, boxOf, corner, drag, helpersOwn, swapSides, videoStands } from './with-screen';
import { expectHelper, follow, openLive, test } from './with-helper';

const captureOf = (page: Page) => page.getByRole('button', { name: 'Capture', exact: true });
const actionsAreLeft = async (page: Page) => (await boxOf(area(page, 'Actions'))).left === 0;

async function expectWhatnot(page: Page): Promise<void> {
  await expect(theSwitch(page)).toHaveText('Helper (F2)');
  await expect(captureOf(page)).toBeVisible();
  await expect(helperScreen(page)).toBeHidden();
}

test('9. the screen that was left is the screen that comes after a reload', async ({ helper, live }) => {
  await theSwitch(live).click();
  await expectWhatnot(live);
  await expect.poll(() => helper.inBackground("chrome.storage.local.get('item:screen.look').then((all) => all['item:screen.look']?.value?.helper ?? null)")).toBe(false);
  await live.reload();
  await expect(helper.mark(live)).toHaveAttribute('data-whatnot-helper', 'on');
  await expectWhatnot(live);
  await theSwitch(live).click();
  await expectHelper(live);
  await live.reload();
  await expectHelper(live);
});

test('5. the side is as it was left after a reload, and after a restart', async ({ helper, live }) => {
  expect(await actionsAreLeft(live)).toBe(true);
  await swapSides(live).click();
  expect(await actionsAreLeft(live)).toBe(false);
  await live.reload();
  await expectHelper(live);
  expect(await actionsAreLeft(live)).toBe(false);
  const next = await helper.again();
  const page = await openLive(next);
  await expectHelper(page);
  expect(await actionsAreLeft(page)).toBe(false);
  await next.close();
});

test('11. the video stands where it was left after a reload, and after a restart', async ({ helper, live }) => {
  const { left } = await boxOf(area(live, 'Video'));
  await drag(live, 200);
  const stands = async (page: Page) => {
    await expect.poll(async () => Math.abs((await boxOf(area(page, 'Video'))).left - left - 200)).toBeLessThanOrEqual(1);
    expect(await videoStands(page)).toBe(true);
  };
  await stands(live);
  await expect.poll(() => helper.inBackground("chrome.storage.local.get('item:screen.look').then((all) => all['item:screen.look']?.value?.share ?? 0)")).toBeGreaterThan(0.6);
  await live.reload();
  await expectHelper(live);
  await stands(live);
  const next = await helper.again();
  const page = await openLive(next);
  await expectHelper(page);
  await stands(page);
  await next.close();
});

test("10. after a move nothing of the helper's is in the page, and back there is one screen again", async ({ live }) => {
  expect(await helpersOwn(live)).toBe(1);
  await follow(live, addresses.elsewhere);
  await expect.poll(() => helpersOwn(live)).toBe(0);
  await expect(live.locator('[popover], [data-whatnot-helper-video], [data-whatnot-helper]')).toHaveCount(0);
  await follow(live, addresses.live);
  await expectHelper(live);
  expect(await helpersOwn(live)).toBe(1);
  await expect(helperScreen(live)).toHaveCount(1);
  await expect(theSwitch(live)).toHaveCount(1);
});

test("10. `page-capture`'s button is in the box on both screens, and its line in the notice", async ({ live }) => {
  const copied = /^Copy made: whatnot-page-/;
  await expect(helperScreen(live).getByRole('region', { name: 'Helper' }).getByRole('button', { name: 'Capture' })).toBeVisible();
  await captureOf(live).click();
  await expect(area(live, 'Notice').getByRole('status')).toHaveText(copied);
  await expect.poll(() => videoStands(live)).toBe(true);
  await theSwitch(live).click();
  await expect(corner(live, 'Helper').getByRole('button', { name: 'Capture' })).toBeVisible();
  await expect(corner(live, 'Notice').getByRole('status')).toHaveText(copied);
});
