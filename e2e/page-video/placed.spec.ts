// Acceptance lines 1 and 2 of docs/modules/page-video.md: the picture
// shows whole in the helper's place, and is Whatnot's own player.
import { expect } from '@playwright/test';
import { alike, boxOf, coloursAt, expectGoesOn, LIFTED, listenTo, LOUD, nineOf, PICTURE, setPlace, stands, stateOf, test } from './with-video';

for (const [wide, high] of [[1080, 1920], [720, 1280]] as const) {
  test.describe(`1. a picture of ${String(wide)} by ${String(high)}`, () => {
    test.use({ options: { picture: wide } });

    test('fills the place, and nothing of the place shows', async ({ page, helper }) => {
      await helper.place();
      expect(await helper.heard()).toEqual([{ kind: 'video', placed: true, wide, high }]);
      const place = await boxOf(page, '#place');
      expect([place.width, place.height]).toEqual([534.375, 950]);
      expect(await stands(page)).toBe(true);
      const seen = await coloursAt(page, nineOf(place));
      expect(alike(seen, PICTURE), JSON.stringify(seen)).toBe(true);
    });

    test('is whole and in the middle of a narrower place, which shows above and below it', async ({ page, helper }) => {
      await setPlace(page, { width: '300px' });
      await helper.place();
      expect(await stands(page)).toBe(true);
      const { left, top, width, height } = await boxOf(page, '#place');
      expect([width, height]).toEqual([300, 950]);
      const high = (width * 16) / 9;
      const shown = { left, width, top: top + (height - high) / 2, height: high };
      const middle = left + width / 2;
      const [above, below] = [shown.top, shown.top + high];
      const seen = await coloursAt(page, [...nineOf(shown), ...[10, above - 4, below + 4, height - 10].map((y) => ({ x: middle, y })), ...[above + 4, below - 4].map((y) => ({ x: left + 4, y }))]);
      const wanted = [...PICTURE, LOUD, LOUD, LOUD, LOUD, PICTURE[0] ?? [], PICTURE[8] ?? []];
      expect(alike(seen, wanted), JSON.stringify(seen)).toBe(true);
    });
  });
}

test('2. the page has two attributes and one sheet more, and nothing else is changed', async ({ page, helper }) => {
  const before = await stateOf(page);
  const watched = await page.evaluateHandle(() => {
    const video = document.querySelector('video');
    const seen = { video, parent: video?.parentNode, at: [...(video?.parentNode?.childNodes ?? [])].indexOf(video as ChildNode), changes: [] as string[] };
    new MutationObserver((changes) => {
      for (const { type, target, attributeName } of changes) seen.changes.push(`${type} ${target === video ? 'of the video' : 'elsewhere'} ${attributeName ?? ''}`);
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    return seen;
  });
  await helper.place();
  expect(await stands(page)).toBe(true);
  await expectGoesOn(page);
  expect(await watched.evaluate(({ changes }) => changes.sort())).toEqual(['attributes of the video data-whatnot-helper-video', 'attributes of the video popover']);
  expect(await watched.evaluate(({ video, parent, at }) => video === document.querySelector('video') && video?.parentNode === parent && parent?.childNodes[at] === video)).toBe(true);
  expect(await stateOf(page)).toEqual({ attributes: { ...before.attributes, ...LIFTED }, sheets: before.sheets + 1 });
});

test('2. it plays on, with no pause and nothing loaded again', async ({ page, helper }) => {
  const heard = await listenTo(page, 'pause', 'emptied');
  await helper.place();
  expect(await stands(page)).toBe(true);
  await expectGoesOn(page);
  expect(await heard()).toEqual([]);
});

test('2. it lies over an element at the highest `z-index`', async ({ page, helper }) => {
  await helper.place();
  const place = await boxOf(page, '#place');
  await page.evaluate(({ left, top, width, height }) => {
    const cover = document.createElement('div');
    cover.style.cssText = `position: fixed; z-index: 2147483647; background: rgb(0, 255, 0); left: ${String(left)}px; top: ${String(top)}px; width: ${String(width)}px; height: ${String(height)}px`;
    document.documentElement.append(cover);
  }, place);
  const seen = await coloursAt(page, nineOf(place));
  expect(alike(seen, PICTURE), JSON.stringify(seen)).toBe(true);
});

test('2. a press on it reaches the place, and not the `video`', async ({ page, helper }) => {
  const video = await listenTo(page, 'pointerdown', 'mousedown', 'click');
  const place = await page.evaluateHandle(() => {
    const events: string[] = [];
    document.querySelector('#test-host')?.shadowRoot?.querySelector('#place')?.addEventListener('click', () => events.push('click'));
    return events;
  });
  await helper.place();
  const { left, top, width, height } = await boxOf(page, '#place');
  await page.mouse.click(left + width / 2, top + height / 2);
  expect(await place.jsonValue()).toEqual(['click']);
  expect(await video()).toEqual([]);
});
