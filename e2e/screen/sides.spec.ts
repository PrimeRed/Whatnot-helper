// Acceptance line 5 of docs/modules/screen.md, less the reload, which is
// in kept.spec.ts: which side the actions sit on is the seller's choice.
import { expect } from '@playwright/test';
import { area, boxOf, near, swapSides, test } from './with-screen';

test('5. a press of `Swap sides` puts each side where the other was, and the box stays', async ({ page, helper }) => {
  await helper.keeps();
  const [actions, chat, box, video] = [await boxOf(area(page, 'Actions')), await boxOf(area(page, 'Chat')), await boxOf(area(page, 'Helper')), await boxOf(area(page, 'Video'))];
  expect(actions.left).toBeLessThan(video.left);
  expect(chat.left).toBeGreaterThan(video.left);
  await swapSides(page).click();
  await expect.poll(async () => (await boxOf(area(page, 'Actions'))).left).toBeCloseTo(chat.left, 0);
  expect((await boxOf(area(page, 'Chat'))).left).toBeCloseTo(actions.left, 0);
  expect((await boxOf(area(page, 'Actions'))).width).toBeCloseTo(chat.width, 0);
  expect(near(await boxOf(area(page, 'Helper')), box)).toBe(true);
  expect(near(await boxOf(area(page, 'Video')), video)).toBe(true);
  await swapSides(page).click();
  await expect.poll(async () => (await boxOf(area(page, 'Actions'))).left).toBeCloseTo(actions.left, 0);
});

test('5. Enter held on it swaps once', async ({ page, helper }) => {
  await helper.keeps();
  const before = await boxOf(area(page, 'Chat'));
  await swapSides(page).focus();
  for (let press = 0; press < 10; press += 1) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect((await boxOf(area(page, 'Chat'))).left).toBe(0);
  expect(before.left).toBeGreaterThan(0);
  await expect(swapSides(page)).toBeFocused();
  // The next press counts again.
  await page.keyboard.press('Enter');
  expect((await boxOf(area(page, 'Chat'))).left).toBeCloseTo(before.left, 0);
});
