// Acceptance line 3 of docs/modules/screen.md, while the helper's
// screen shows: everything is reached by keyboard alone (D18).
import { expect, type Locator } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { area, boxOf, buttonOf, faultsOf, fillAll, focused, PLACES, swapSides, test, walk } from './with-screen';

// The video's place, which is no button.
const VIDEO = "the helper's div";

test("3. Tab reaches each control and nothing of the page's, and Shift and Tab go back", async ({ page, helper }) => {
  await fillAll(helper);
  expect(await focused(page)).toBe("the helper's dialog");
  const all = [...PLACES, 'Whatnot (F2)', 'Swap sides'];
  const on = await walk(page, 'Tab', 20);
  expect(on.slice(0, 9)).toEqual(['status', 'run', VIDEO, 'chat', 'questions', 'stop', 'tools', 'Whatnot (F2)', 'Swap sides']);
  expect(on.filter((one) => one.startsWith("the page's"))).toEqual([]);
  await swapSides(page).focus();
  const back = await walk(page, 'Shift+Tab', 8);
  expect(back).toEqual(['Whatnot (F2)', 'tools', 'stop', 'questions', 'chat', VIDEO, 'run', 'status']);
  expect((await walk(page, 'Shift+Tab', 12)).filter((one) => one.startsWith("the page's"))).toEqual([]);
  expect(all.every((name) => on.includes(name))).toBe(true);
});

test('3. Tab held down goes on past the switch and `Swap sides`', async ({ page, helper }) => {
  await fillAll(helper);
  await buttonOf(page, 'tools').focus();
  await page.keyboard.down('Tab');
  await expect(theSwitch(page)).toBeFocused();
  await page.keyboard.down('Tab');
  await expect(swapSides(page)).toBeFocused();
  await page.keyboard.down('Tab');
  await expect(swapSides(page)).not.toBeFocused();
  await page.keyboard.up('Tab');
});

test('3. each control shows a ring while it has the focus, and Enter and Space press it', async ({ page, helper }) => {
  await fillAll(helper);
  const ringed = async (button: Locator) => {
    await expect(async () => {
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused({ timeout: 50 });
    }).toPass();
    const ring = await button.evaluate((element) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(element);
      return { outlineStyle, wide: Number.parseFloat(outlineWidth) };
    });
    expect(ring.outlineStyle).toBe('solid');
    expect(ring.wide).toBeGreaterThanOrEqual(3);
  };
  for (const name of PLACES) {
    await ringed(buttonOf(page, name));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(buttonOf(page, name)).toHaveAttribute('data-presses', '2');
  }
  await ringed(theSwitch(page));
  await ringed(swapSides(page));
  const chatIsLeft = async () => (await boxOf(area(page, 'Chat'))).left === 0;
  expect(await chatIsLeft()).toBe(false);
  await page.keyboard.press('Enter');
  expect(await chatIsLeft()).toBe(true);
  await page.keyboard.press('Space');
  expect(await chatIsLeft()).toBe(false);
});

test('3. the accessibility check finds nothing, with lines in the notice and without', async ({ page, helper }) => {
  await fillAll(helper);
  expect(await faultsOf(page)).toEqual([]);
  await helper.say('fault', 'A made-up fault.');
  await helper.say('news', 'Some made-up news.');
  expect(await faultsOf(page)).toEqual([]);
});

test('no key pressed in the screen reaches a listener of the page at its document', async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  const heard = await page.evaluateHandle(() => {
    const keys: string[] = [];
    for (const type of ['keydown', 'keypress', 'keyup']) document.addEventListener(type, () => keys.push(type));
    return keys;
  });
  await buttonOf(page, 'chat').focus();
  await page.keyboard.press('a');
  await page.keyboard.press('Enter');
  await expect(buttonOf(page, 'chat')).toHaveAttribute('data-presses', '1');
  expect(await heard.jsonValue()).toEqual([]);
});

test('Escape does not take the screen down', async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  for (let press = 0; press < 3; press += 1) await page.keyboard.press('Escape');
  await expect(helperScreen(page)).toBeVisible();
  expect(await helperScreen(page).evaluate((dialog) => dialog.matches(':modal'))).toBe(true);
});
