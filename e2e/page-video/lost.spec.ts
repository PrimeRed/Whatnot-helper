// Acceptance line 5 of docs/modules/page-video.md: when the video
// cannot be found it places nothing, and it comes back without a reload.
import { expect, type Page } from '@playwright/test';
import type { Helper } from './with-video';
import { alike, boxOf, coloursAt, expectGoesOn, LIFTED, nineOf, PICTURE, plays, stands, stateOf, test } from './with-video';

const PLACED = { kind: 'video', placed: true, wide: 1080, high: 1920 };
const NOT_PLACED = { kind: 'video', placed: false, wide: 0, high: 0 };

/** Puts a second `video` into the page, with no picture. */
const putSecond = (page: Page) =>
  page.evaluate(() => {
    const second = document.createElement('video');
    second.muted = true;
    document.body.append(second);
  });

/** Waits until all that `hear` was told is this. */
const expectHeard = (helper: Helper, ...events: unknown[]) => expect.poll(() => helper.heard()).toEqual(events);

test('5. taken out and put back, it is lifted again, with no page asked for', async ({ page, fake, helper }) => {
  await helper.place();
  const asks: string[] = [];
  page.on('request', (request) => asks.push(request.url()));
  await fake.tab(page).remove('video');
  await expectHeard(helper, PLACED, NOT_PLACED);
  await fake.tab(page).restore('video');
  await expectHeard(helper, PLACED, NOT_PLACED, PLACED);
  expect(await stands(page)).toBe(true);
  await expectGoesOn(page);
  expect(asks.filter((address) => !address.startsWith('blob:'))).toEqual([]);
});

test('5. a second `video` changes nothing until it has a picture, and then neither is placed', async ({ page, helper }) => {
  const before = await stateOf(page);
  await helper.place();
  await putSecond(page);
  expect(await helper.whole()).toBe(true);
  expect(await stands(page)).toBe(true);
  expect(await helper.heard()).toEqual([PLACED]);

  await page.evaluate(async () => {
    const [first, second] = document.querySelectorAll('video');
    if (!first || !second) return;
    second.srcObject = first.srcObject;
    await second.play();
  });
  await expectHeard(helper, PLACED, NOT_PLACED);
  expect(await stateOf(page, 0)).toEqual(before);
  expect(await stateOf(page, 1)).toEqual({ attributes: {}, sheets: before.sheets });
});

test('5. emptied it is lost, and with its stream again it is lifted again', async ({ page, helper }) => {
  const before = await stateOf(page);
  await helper.place();
  const stream = await page.evaluateHandle(() => {
    const video = document.querySelector('video');
    const taken = video?.srcObject ?? null;
    if (video) video.srcObject = null;
    return taken;
  });
  await expectHeard(helper, PLACED, NOT_PLACED);
  expect(await stateOf(page)).toEqual(before);

  await stream.evaluate(async (taken) => {
    const video = document.querySelector('video');
    if (!video) return;
    video.srcObject = taken;
    await video.play();
  });
  await expectHeard(helper, PLACED, NOT_PLACED, PLACED);
  expect(await stands(page)).toBe(true);
});

test('5. with its stream ended it stays in its place', async ({ page, helper }) => {
  await helper.place();
  const active = await page.locator('video').evaluate(async (video: HTMLVideoElement) => {
    const stream = video.srcObject as MediaStream;
    for (const track of stream.getTracks()) track.stop();
    // Two frames on, whatever the end does to the `video` is done.
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return stream.active;
  });
  expect(active).toBe(false);
  expect(await helper.whole()).toBe(true);
  expect(await stands(page)).toBe(true);
  expect(await helper.heard()).toEqual([PLACED]);
});

test("5. one that bears a `popover` of the page's own is left as it is", async ({ page, helper }) => {
  await page.locator('video').evaluate((video) => {
    video.setAttribute('popover', 'auto');
  });
  const before = await stateOf(page);
  await helper.place();
  expect(await helper.heard()).toEqual([NOT_PLACED]);
  expect(await helper.whole()).toBe(false);
  expect(await stateOf(page)).toEqual(before);
});

test('5. one with a width in its own `style` is lifted all the same', async ({ page, helper }) => {
  await page.locator('video').evaluate((video: HTMLVideoElement) => {
    video.style.width = '100px';
  });
  await helper.place();
  expect(await stands(page)).toBe(true);
  expect((await stateOf(page)).attributes).toMatchObject({ ...LIFTED, style: 'width: 100px;' });
});

test("5. so is one that a rule of the page's own, marked important, gives another, and a look", async ({ page, helper }) => {
  await page.addStyleTag({ content: 'html body main section video[class] { width: 100px !important; opacity: 0.5 !important; filter: invert(1) !important; mask: linear-gradient(transparent, transparent) !important; mix-blend-mode: difference !important; }' });
  await helper.place();
  expect(await stands(page)).toBe(true);
  const seen = await coloursAt(page, nineOf(await boxOf(page, '#place')));
  expect(alike(seen, PICTURE), JSON.stringify(seen)).toBe(true);
});

test('5. one whose `style` holds a width marked `!important` is not, and is left as it was', async ({ page, helper }) => {
  await page.locator('video').evaluate((video: HTMLVideoElement) => {
    video.style.setProperty('width', '100px', 'important');
  });
  const before = await stateOf(page);
  await helper.place();
  expect(await helper.heard()).toEqual([NOT_PLACED]);
  expect(await stateOf(page)).toEqual(before);
  expect(await plays(page)).toBe(true);
});
