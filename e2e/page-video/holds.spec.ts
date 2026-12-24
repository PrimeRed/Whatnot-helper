// Acceptance line 4 of docs/modules/page-video.md: it holds the place.
import { expect, type Page } from '@playwright/test';
import { boxOf, setPlace, stands, stateOf, test, LIFTED } from './with-video';

const moves: Record<string, (page: Page) => Promise<void>> = {
  'the window is made 1280 by 720': (page) => page.setViewportSize({ width: 1280, height: 720 }),
  'the place is made narrower': (page) => setPlace(page, { width: '320px' }),
  'the place is moved, and not resized': (page) => setPlace(page, { left: '40px' }),
};
for (const [what, change] of Object.entries(moves)) {
  test(`4. when ${what}, the picture's box is the place's again`, async ({ page, helper }) => {
    await helper.place();
    const before = await boxOf(page, '#place');
    await change(page);
    expect(await boxOf(page, '#place')).not.toEqual(before);
    await expect.poll(() => stands(page)).toBe(true);
    expect(await helper.heard()).toHaveLength(1);
  });
}

// Each says whether the `video` is lifted still, in the one call, so
// that no frame comes between the two.
const ends: Record<string, (video: HTMLVideoElement) => boolean> = {
  'the page moves the `video` to another parent': (video) => {
    document.querySelector('main')?.append(video);
    return video.matches(':popover-open');
  },
  'the page ends the lift': (video) => {
    video.hidePopover();
    return video.matches(':popover-open');
  },
  'the page takes the `popover` away': (video) => {
    video.removeAttribute('popover');
    return video.matches(':popover-open');
  },
};
for (const [what, end] of Object.entries(ends)) {
  test(`4. when ${what}, it is lifted again`, async ({ page, helper }) => {
    await helper.place();
    expect(await stands(page)).toBe(true);
    expect(await page.locator('video').evaluate(end)).toBe(false);
    await expect.poll(() => stands(page)).toBe(true);
    expect((await stateOf(page)).attributes).toMatchObject(LIFTED);
    expect(await helper.heard()).toHaveLength(1);
  });
}

test('4. when the page hides what the `video` is in, and shows it again, it is lifted again', async ({ page, helper }) => {
  const before = await stateOf(page);
  await helper.place();
  const show = (display: string) =>
    page.locator('main').evaluate((main, how) => {
      main.style.display = how;
    }, display);
  await show('none');
  await expect.poll(async () => (await helper.heard()).map(({ placed }) => placed)).toEqual([true, false]);
  expect(await stateOf(page)).toEqual(before);
  await show('');
  await expect.poll(async () => (await helper.heard()).map(({ placed }) => placed)).toEqual([true, false, true]);
  expect(await stands(page)).toBe(true);
});
