// Acceptance line 4 of docs/modules/screen.md: Whatnot's own styles do
// not change how the helper's screen looks. That its page throws the
// element out does not lose it either.
import { expect, type Page } from '@playwright/test';
import { helperScreen } from './hands';
import { area, buttonOf, coloursAt, boxOf, fillAll, isPicture, nineOf, swapSides, test, videoStands } from './with-screen';

const AREAS = ['Notice', 'Status', 'Video', 'Chat', 'Actions', 'Helper'] as const;

const looksOf = async (page: Page): Promise<unknown[]> => {
  const looks: unknown[] = [];
  for (const one of [helperScreen(page), ...AREAS.map((name) => area(page, name)), buttonOf(page, 'chat'), swapSides(page)]) {
    looks.push(await one.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const { fontSize, fontFamily, color, backgroundColor, borderTopWidth, marginTop, display } = getComputedStyle(element);
      return { left, top, width, height, fontSize, fontFamily, color, backgroundColor, borderTopWidth, marginTop, display };
    }));
  }
  return looks;
};

for (const root of ['10px', '30px']) {
  test(`4. a sheet of the page's, with the root's font at ${root}, changes nothing`, async ({ page, helper }) => {
    await fillAll(helper);
    await helper.say('news', 'Some made-up news.');
    const before = await looksOf(page);
    await page.addStyleTag({ content: `
      html { font-size: ${root} !important; }
      * { color: lime !important; font: italic 40px serif !important; border: 5px solid red !important; margin: 7px !important; letter-spacing: 9px !important; direction: rtl !important; }
      div { display: none !important; }
      dialog { padding: 50px !important; }` });
    await expect(page.locator('.screen, main').first()).toHaveCSS('color', 'rgb(0, 255, 0)');
    expect(await looksOf(page)).toEqual(before);
  });
}

test('thrown out by the page, the screen is back, with the video over its place', async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  await helperScreen(page).evaluate((dialog) => {
    (dialog.getRootNode() as ShadowRoot).host.remove();
  });
  await expect(helperScreen(page)).toBeVisible();
  await expect(buttonOf(page, 'chat')).toBeVisible();
  await expect.poll(() => videoStands(page)).toBe(true);
  expect(await helperScreen(page).evaluate((dialog) => dialog.matches(':modal'))).toBe(true);
  const seen = await coloursAt(page, nineOf(await boxOf(area(page, 'Video'))));
  expect(isPicture(seen), JSON.stringify(seen)).toBe(true);
});
