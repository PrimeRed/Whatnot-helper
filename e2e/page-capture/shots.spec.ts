// The pictures of this module: the page with the button in each of its
// three states. `pnpm -s screenshot page-capture` says where they go.
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { saved } from './saved';
import { breakMaking, captureOf, COPIED, FAILED, test } from './with-capture';

test('the button waits, has made a copy, and has failed', async ({ helper, live }, info) => {
  const shot = (name: string) => live.screenshot({ path: join(process.env.SHOTS_DIR ?? info.outputDir, `${name}.png`) });
  await helper.fake.tab(live).to(40_000);
  await shot('waits');
  await saved(live);
  await expect(live.getByText(COPIED)).toBeVisible();
  await shot('has-made-a-copy');
  await breakMaking(helper, live);
  await captureOf(live).click();
  await expect(live.getByText(FAILED)).toBeVisible();
  await shot('has-failed');
});
