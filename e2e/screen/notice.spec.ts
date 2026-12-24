// Acceptance line 8 of docs/modules/screen.md, while the helper's
// screen shows: the notice shows what it is given, as text.
import { expect, type Locator, type Page } from '@playwright/test';
import { area, boxOf, coloursAt, isPicture, nineOf, swapSides, test, videoStands } from './with-screen';

const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';
const line = (page: Page, role: 'alert' | 'status', words: string): Locator => area(page, 'Notice').getByRole(role).filter({ hasText: words });
const lines = (page: Page): Promise<string[]> => area(page, 'Notice').locator('p').allTextContents();

test('8. lines show in the order set, each in its tone, and markup as its own characters', async ({ page, helper }) => {
  const markup = '<b>Sold</b> & <img src=x>';
  await helper.say('news', 'One.');
  await helper.say('fault', 'Two.');
  await helper.say('news', markup);
  expect(await lines(page)).toEqual(['One.', 'Two.', markup]);
  await expect(area(page, 'Notice').locator('b, img')).toHaveCount(0);
  await expect(line(page, 'alert', 'Two.')).toBeVisible();
  await expect(line(page, 'status', 'One.')).toBeVisible();
  const ground = (one: Locator) => one.evaluate((element) => getComputedStyle(element).backgroundColor.match(/\d+/g)?.map(Number) ?? []);
  const [red = 0, green = 0, blue = 0] = await ground(line(page, 'alert', 'Two.'));
  expect(red).toBeGreaterThan(green + blue);
  const grey = await ground(line(page, 'status', 'One.'));
  expect(Math.max(...grey) - Math.min(...grey)).toBeLessThan(30);
  await helper.unsay('Two.');
  expect(await lines(page)).toEqual(['One.', markup]);
});

test('8. a line makes all beneath it lower, the video still 9 to 16, and covers nothing of it', async ({ page, helper }) => {
  const before = await boxOf(area(page, 'Video'));
  await helper.say('fault', 'One.');
  await helper.say('news', 'Two.');
  const notice = await boxOf(area(page, 'Notice'));
  expect([notice.left, notice.top, notice.width]).toEqual([0, 0, 1920]);
  expect(notice.height).toBeGreaterThan(0);
  const place = await boxOf(area(page, 'Video'));
  expect(place.top).toBeCloseTo(notice.height, 0);
  expect(place.height).toBeCloseTo(950 - notice.height, 0);
  expect(place.width).toBeCloseTo((place.height * 9) / 16, 0);
  expect(place.left + place.width / 2).toBeCloseTo(960, 0);
  await expect.poll(() => videoStands(page)).toBe(true);
  const seen = await coloursAt(page, nineOf(place));
  expect(isPicture(seen), JSON.stringify(seen)).toBe(true);
  await helper.unsay('One.');
  await helper.unsay('Two.');
  expect(await boxOf(area(page, 'Video'))).toEqual(before);
});

test("8. the notice takes a third of the window's height at most, and scrolls within itself", async ({ page, helper }) => {
  for (let at = 1; at <= 20; at += 1) await helper.say('news', `Line ${String(at)}.`);
  const { height } = await boxOf(area(page, 'Notice'));
  expect(height).toBeCloseTo(950 / 3, 0);
  expect(await area(page, 'Notice').evaluate((notice) => notice.scrollHeight > notice.clientHeight)).toBe(true);
});

test("8. `page-health`'s line comes first, and goes when the video is back", async ({ page, helper, fake }) => {
  await helper.say('fault', 'Another.');
  await fake.tab(page).remove('video');
  const off = line(page, 'alert', 'Off: the video.');
  await expect(off).toBeVisible({ timeout: 15_000 });
  expect(await lines(page)).toEqual(["Off: the video. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.", 'Another.']);
  await fake.tab(page).restore('video');
  await expect(off).toHaveCount(0);
  await expect.poll(() => videoStands(page)).toBe(true);
  expect(await lines(page)).toEqual(['Another.']);
});

test('8. after a save that failed its fault shows, and goes at the next swap that is kept', async ({ page, helper }) => {
  await swapSides(page).click();
  await expect(line(page, 'alert', NOT_KEPT)).toBeVisible();
  await helper.keeps();
  await swapSides(page).click();
  await expect(line(page, 'alert', NOT_KEPT)).toHaveCount(0);
});
