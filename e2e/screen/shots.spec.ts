// The pictures of this module: the helper's screen with the actions on
// each side, with the video dragged aside, and with two lines in the
// notice, and Whatnot's own screen
// with the box in its corner. `pnpm -s screenshot
// screen` says where they go.
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { area, drag, fillAll, swapSides, test, videoStands } from './with-screen';

test("the helper's screen, on either side and with two lines, and Whatnot's own", async ({ page, helper }, info) => {
  const photo = (name: string) => page.screenshot({ path: join(process.env.SHOTS_DIR ?? info.outputDir, `${name}.png`) });
  const shot = async (name: string) => {
    await expect.poll(() => videoStands(page)).toBe(true);
    await photo(name);
  };
  await helper.keeps();
  await fillAll(helper);
  await shot('actions-on-the-left');
  await swapSides(page).click();
  await shot('actions-on-the-right');
  await swapSides(page).click();
  await drag(page, 250);
  await shot('video-dragged-aside');
  await page.mouse.dblclick(960, 475);
  await helper.say('fault', 'A fault of the helper shows on red.');
  await helper.say('news', 'News of the helper shows on grey.');
  await expect(area(page, 'Notice').locator('p')).toHaveCount(2);
  await shot('two-lines-in-the-notice');
  await theSwitch(page).click();
  await expect(helperScreen(page)).toBeHidden();
  await photo('whatnots-own-screen');
});
