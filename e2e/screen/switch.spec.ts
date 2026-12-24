// Acceptance line 2 of docs/modules/screen.md: one press, or one key,
// goes to Whatnot's own screen, and one comes back.
import { expect, type JSHandle, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { helperScreen, theSwitch } from './hands';
import { type Box, boxOf, coloursAt, hold, isPicture, nineOf } from './with-screen';
import { expectHelper, linkOf, test } from './with-helper';

const videoOf = (page: Page) => page.locator('video').first();
const chatBox = (page: Page) => page.getByRole('textbox', { name: 'Say something' });

type Bears = { box: Box; bears: string[]; sheets: number };
/** Where the `video` is, and all that it bears. */
const videoNow = async (page: Page): Promise<Bears> => ({
  box: await boxOf(videoOf(page)),
  bears: await videoOf(page).evaluate((video) => video.getAttributeNames().sort()),
  sheets: await page.evaluate(() => document.adoptedStyleSheets.length),
});

/** Every `pause` that the `video` hears from now on. */
const pausesOf = (page: Page): Promise<JSHandle<string[]>> => videoOf(page).evaluateHandle((video) => {
  const heard: string[] = [];
  video.addEventListener('pause', ({ type }) => heard.push(type));
  return heard;
});

/** Each key that the page's own chat box hears from now on. */
const keysOf = (page: Page): Promise<JSHandle<string[]>> => chatBox(page).evaluateHandle((box) => {
  const heard: string[] = [];
  for (const type of ['keydown', 'keypress', 'keyup']) box.addEventListener(type, (event) => heard.push(`${type} ${(event as KeyboardEvent).key}`));
  return heard;
});

/** Every switch from now on, by which screen shows after it. */
const switchesOf = (page: Page): Promise<JSHandle<boolean[]>> => helperScreen(page).evaluateHandle((dialog) => {
  const seen: boolean[] = [];
  new MutationObserver((changes) => {
    for (const { oldValue } of changes) seen.push(oldValue === null);
  }).observe(dialog, { attributeFilter: ['open'], attributeOldValue: true });
  return seen;
});

async function expectWhatnot(page: Page): Promise<void> {
  await expect(helperScreen(page)).toBeHidden();
  await expect(theSwitch(page)).toHaveCount(1);
  await expect(theSwitch(page)).toBeVisible();
  await expect(theSwitch(page)).toHaveText('Helper (F2)');
}

const POINTS = [[300, 24], [1500, 24], [8, 300], [960, 60], [1200, 940], [1912, 500], [150, 60], [1500, 700]].map(([x = 0, y = 0]) => ({ x, y }));

test("2. a press of the switch goes to Whatnot's own screen, and the next one comes back", async ({ live, bare }) => {
  const pages: string[] = [];
  live.on('request', (request) => {
    if (request.isNavigationRequest()) pages.push(request.url());
  });
  const pauses = await pausesOf(live);
  await expect(theSwitch(live)).toHaveCount(1);
  await expect(theSwitch(live)).toHaveText('Whatnot (F2)');
  await theSwitch(live).click();
  await expectWhatnot(live);
  expect(await videoNow(live)).toEqual(await videoNow(bare));
  expect(await coloursAt(live, POINTS)).toEqual(await coloursAt(bare, POINTS));
  const seen = await coloursAt(live, nineOf(await boxOf(videoOf(live))));
  expect(isPicture(seen), JSON.stringify(seen)).toBe(true);

  await theSwitch(live).click();
  await expectHelper(live);
  await expect(theSwitch(live)).toHaveCount(1);
  await expect(theSwitch(live)).toHaveText('Whatnot (F2)');
  expect(await pauses.jsonValue()).toEqual([]);
  expect(pages).toEqual([]);

  await theSwitch(live).click();
  await expectWhatnot(live);
  await linkOf(live).click();
  await expect(live).toHaveURL(addresses.elsewhere);
});

test("2. the key does the same from each screen, also with the cursor in the page's chat box", async ({ live }) => {
  await live.keyboard.press('F2');
  await expectWhatnot(live);
  await chatBox(live).pressSequentially('Made-up');
  const heard = await keysOf(live);
  await live.keyboard.press('F2');
  await expectHelper(live);
  await live.keyboard.press('F2');
  await expectWhatnot(live);
  await expect(chatBox(live)).toBeFocused();
  await expect(chatBox(live)).toHaveValue('Made-up');
  expect(await heard.jsonValue()).toEqual([]);
  // Where the cursor was, the seller writes on.
  await live.keyboard.insertText(' words');
  await expect(chatBox(live)).toHaveValue('Made-up words');
});

test('3. Space on the switch presses it once, on each screen', async ({ live }) => {
  const switches = await switchesOf(live);
  await theSwitch(live).focus();
  await live.keyboard.press('Space');
  await expectWhatnot(live);
  await theSwitch(live).focus();
  await hold(live, 'Space');
  await expectHelper(live);
  expect(await switches.jsonValue()).toEqual([false, true]);
});

test("2. where the switch was pressed on Whatnot's own screen, the way back gives it the focus there", async ({ live }) => {
  await live.keyboard.press('F2');
  await chatBox(live).focus();
  await theSwitch(live).click();
  await expectHelper(live);
  await live.keyboard.press('F2');
  await expectWhatnot(live);
  await expect(theSwitch(live)).toBeFocused();
});

test("2. a held key switches once, and the page's chat box hears none of its repeats", async ({ live }) => {
  await live.keyboard.press('F2');
  await chatBox(live).focus();
  await live.keyboard.press('F2');
  await expectHelper(live);
  const [heard, switches] = [await keysOf(live), await switchesOf(live)];

  await hold(live, 'F2');
  await expectWhatnot(live);
  await expect(chatBox(live)).toBeFocused();
  expect(await switches.jsonValue()).toEqual([false]);
  await hold(live, 'F2');
  await expectHelper(live);
  expect(await switches.jsonValue()).toEqual([false, true]);

  await theSwitch(live).focus();
  await hold(live, 'Enter');
  await expectWhatnot(live);
  await expect(chatBox(live)).toBeFocused();
  expect(await switches.jsonValue()).toEqual([false, true, false]);
  expect(await heard.jsonValue()).toEqual([]);
  // Let go, the key is the page's again.
  await live.keyboard.press('Enter');
  expect(await heard.jsonValue()).toEqual(['keydown Enter', 'keypress Enter', 'keyup Enter']);
});

test('2. the key with Ctrl, Alt or Shift does nothing', async ({ live }) => {
  const switches = await switchesOf(live);
  for (const held of ['Control', 'Alt', 'Shift']) await live.keyboard.press(`${held}+F2`);
  expect(await switches.jsonValue()).toEqual([]);
  await expectHelper(live);
  await live.keyboard.press('F2');
  await expectWhatnot(live);
  for (const held of ['Control', 'Alt', 'Shift']) await live.keyboard.press(`${held}+F2`);
  expect(await switches.jsonValue()).toEqual([false]);
});

test("2. while the helper's screen shows, a press where the page's link is does nothing there, and Escape and the wheel change nothing", async ({ live }) => {
  const { left, top, width, height } = await boxOf(linkOf(live));
  await live.mouse.click(left + width / 2, top + height / 2);
  await expect(live).toHaveURL(addresses.live);
  for (let press = 0; press < 3; press += 1) await live.keyboard.press('Escape');
  await expectHelper(live);

  await live.evaluate(() => {
    document.body.style.minHeight = '5000px';
  });
  await live.mouse.wheel(0, 600);
  // The same turn of the wheel does move the page on its own screen.
  await live.keyboard.press('F2');
  await expectWhatnot(live);
  expect(await live.evaluate(() => scrollY)).toBe(0);
  await live.mouse.wheel(0, 600);
  await expect.poll(() => live.evaluate(() => scrollY)).toBeGreaterThan(0);
});
