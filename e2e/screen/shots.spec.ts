// The pictures of this module: the helper's screen with the actions on
// each side, and with two lines in the notice. `pnpm -s screenshot
// screen` says where they go.
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { area, fillAll, swapSides, test, videoStands } from './with-screen';

test("the helper's screen, on either side and with two lines", async ({ page, helper }, info) => {
  const shot = async (name: string) => {
    await expect.poll(() => videoStands(page)).toBe(true);
    await page.screenshot({ path: join(process.env.SHOTS_DIR ?? info.outputDir, `${name}.png`) });
  };
  await helper.keeps();
  await fillAll(helper);
  await shot('actions-on-the-left');
  await swapSides(page).click();
  await shot('actions-on-the-right');
  await swapSides(page).click();
  await helper.say('fault', 'A fault of the helper shows on red.');
  await helper.say('news', 'News of the helper shows on grey.');
  await expect(area(page, 'Notice').locator('p')).toHaveCount(2);
  await shot('two-lines-in-the-notice');
});
