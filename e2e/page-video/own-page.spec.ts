// Acceptance line 6 of docs/modules/page-video.md: it finds the video
// of Whatnot's real page, as the project's own make has it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import type { Make } from '../../fakes/whatnot/index';
import { expectGoesOn, plays, stands, stateOf, test } from './with-video';

const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;
test.use({ options: { make } });

test("6. of the page's two `video`s the one with the picture is lifted, and the other left", async ({ page, helper }) => {
  await expect(page.locator('video')).toHaveCount(2);
  const other = await stateOf(page, 1);
  await helper.place();
  expect(await stands(page, 0)).toBe(true);
  await expectGoesOn(page, 0);
  expect((await stateOf(page, 1)).attributes).toEqual(other.attributes);
});

test('6. so it is where the picture plays in the second', async ({ page, helper }) => {
  const first = await stateOf(page, 0);
  await page.evaluate(async () => {
    const [from, to] = document.querySelectorAll('video');
    if (!from || !to) return;
    to.srcObject = from.srcObject;
    from.srcObject = null;
    to.muted = true;
    await to.play();
  });
  await expect.poll(() => plays(page, 1)).toBe(true);
  await helper.place();
  expect(await stands(page, 1)).toBe(true);
  await expectGoesOn(page, 1);
  expect((await stateOf(page, 0)).attributes).toEqual(first.attributes);
});
