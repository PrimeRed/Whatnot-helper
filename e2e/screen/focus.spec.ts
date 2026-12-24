// Acceptance lines 2 and 3 of docs/modules/screen.md, of the cursor:
// the seller's half-written words and the place in them are kept
// through the switch. No built module has a box to type in yet, so
// these run on the bundle.
import { expect, type Locator, type Page } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { type Helper, hold, test } from './with-screen';

const WORDS = 'Made-up words';
const boxIn = (page: Page): Locator => helperScreen(page).getByRole('textbox', { name: 'chat' });

/** Puts the box in, with the cursor within its words. */
async function writing(page: Page, helper: Helper): Promise<Locator> {
  await helper.keeps();
  expect(await helper.write('chat', WORDS)).toBe('ok');
  const box = boxIn(page);
  await box.focus();
  await box.evaluate((area: HTMLTextAreaElement) => {
    area.setSelectionRange(4, 4);
  });
  return box;
}

/** Its words, and where the cursor is in them. */
const standing = (box: Locator) => box.evaluate((area: HTMLTextAreaElement) => [area.value, area.selectionStart, area.selectionEnd]);
const AS_LEFT = [WORDS, 4, 4];

const onWhatnot = (page: Page) => expect(helperScreen(page)).toBeHidden();

test('2. the key pressed twice leaves the words and the cursor as they were', async ({ page, helper }) => {
  const box = await writing(page, helper);
  await page.keyboard.press('F2');
  await onWhatnot(page);
  await page.keyboard.press('F2');
  await expect(box).toBeFocused();
  expect(await standing(box)).toEqual(AS_LEFT);
});

test('2. so does a click on the switch, and the key', async ({ page, helper }) => {
  const box = await writing(page, helper);
  await theSwitch(page).click();
  await onWhatnot(page);
  await page.keyboard.press('F2');
  await expect(box).toBeFocused();
  expect(await standing(box)).toEqual(AS_LEFT);
});

test('2. with the switch held by Enter for the way back, the box has the focus and hears no repeat', async ({ page, helper }) => {
  const box = await writing(page, helper);
  await page.keyboard.press('F2');
  await onWhatnot(page);
  await theSwitch(page).focus();
  await hold(page, 'Enter');
  await expect(box).toBeFocused();
  expect(await standing(box)).toEqual(AS_LEFT);
});

test('2. with the box taken out meanwhile, the focus is on the switch', async ({ page, helper }) => {
  await writing(page, helper);
  await page.keyboard.press('F2');
  await onWhatnot(page);
  await helper.leave('chat');
  await page.keyboard.press('F2');
  await expect(helperScreen(page)).toBeVisible();
  await expect(theSwitch(page)).toBeFocused();
});

test('3. from a button, and with nothing written, the focus comes back to the switch', async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  await helperScreen(page).getByRole('button', { name: 'chat', exact: true }).focus();
  await page.keyboard.press('F2');
  await onWhatnot(page);
  await page.keyboard.press('F2');
  await expect(theSwitch(page)).toBeFocused();
  // Reached by Tab, and pressed there: it is no box that lost the focus.
  await page.keyboard.press('Enter');
  await onWhatnot(page);
  await page.keyboard.press('F2');
  await expect(theSwitch(page)).toBeFocused();
});
