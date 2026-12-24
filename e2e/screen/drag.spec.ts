// Acceptance line 11 of docs/modules/screen.md: the seller drags the
// video left or right, and it stays there (D23). What is kept over a
// reload is in kept.spec.ts, the box beside it in corner.spec.ts, and
// the save that fails in src/screen/drag.test.ts.
import { expect, type Page } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { area, type Box, boxOf, buttonOf, coloursAt, drag, faultsOf, handle, hold, nineOf, isPicture, near, pull, swapSides, test, videoStands } from './with-screen';

const widths = async (page: Page) => ({ actions: (await boxOf(area(page, 'Actions'))).width, chat: (await boxOf(area(page, 'Chat'))).width });
const middle = async (page: Page): Promise<number> => {
  const { left, width } = await boxOf(area(page, 'Video'));
  return left + width / 2;
};

/** The place and the `video` as the next frame has them. */
const nextFrame = (page: Page): Promise<Box[]> => area(page, 'Video').evaluate((place) => new Promise<Box[]>((done) => {
  requestAnimationFrame(() => {
    done([place, document.querySelector('video')].map((one) => {
      const { left = 0, top = 0, width = 0, height = 0 } = one?.getBoundingClientRect() ?? {};
      return { left, top, width, height };
    }));
  });
}));

const shares = async (page: Page, helper: { saves(): Promise<unknown[]> }): Promise<number[]> => {
  // A word sent by the page's script is heard before the next frame.
  await page.evaluate(() => new Promise(requestAnimationFrame));
  return (await helper.saves()).map((look) => (look as { share: number }).share);
};

test.beforeEach(async ({ helper }) => {
  await helper.keeps();
});

test('11. a press that lets go 5 px on moves nothing, and is not saved', async ({ page, helper }) => {
  expect(await middle(page)).toBeCloseTo(960, 0);
  await drag(page, 5);
  await drag(page, -5);
  expect(await middle(page)).toBeCloseTo(960, 0);
  expect(await shares(page, helper)).toEqual([]);
});

test('11. the video goes with the mouse at each step, the sides take what it leaves, and it is saved once', async ({ page, helper }) => {
  const heard = await page.locator('video').first().evaluateHandle((video) => {
    const all: string[] = [];
    for (const type of ['pause', 'click']) video.addEventListener(type, () => all.push(type));
    return all;
  });
  const [place, sides] = [await boxOf(area(page, 'Video')), await widths(page)];
  const [x, y] = [place.left + 100, place.top + 300];
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let by = 20; by <= 200; by += 20) {
    // Up and down is nothing to it.
    await page.mouse.move(x + by, y + by);
    const wanted = { ...place, left: place.left + by };
    const seen = await nextFrame(page);
    expect(seen.every((box) => near(box, wanted)), JSON.stringify([seen, wanted])).toBe(true);
    const now = await widths(page);
    expect(Math.abs(now.actions - sides.actions - by)).toBeLessThanOrEqual(1);
    expect(Math.abs(now.chat - sides.chat + by)).toBeLessThanOrEqual(1);
  }
  expect(await shares(page, helper)).toEqual([]);
  await page.mouse.up();
  expect(near(await boxOf(area(page, 'Video')), { ...place, left: place.left + 200 })).toBe(true);
  const kept = await shares(page, helper);
  expect(kept).toHaveLength(1);
  expect(kept[0]).toBeCloseTo((sides.actions + 200) / (sides.actions + sides.chat), 3);
  // Let go, it follows no more.
  await page.mouse.move(400, 300);
  expect(near(await boxOf(area(page, 'Video')), { ...place, left: place.left + 200 })).toBe(true);
  expect(await heard.jsonValue()).toEqual([]);
  const seen = await coloursAt(page, nineOf(await boxOf(area(page, 'Video'))));
  expect(isPicture(seen), JSON.stringify(seen)).toBe(true);
});

test('11. the hand is open over the video and closed while it drags, wherever the mouse is', async ({ page }) => {
  await expect(handle(page)).toHaveCSS('cursor', 'grab');
  await pull(page, -900);
  await expect(handle(page)).toHaveCSS('cursor', 'grabbing');
  await expect(area(page, 'Actions')).toHaveCSS('cursor', 'grabbing');
  await page.mouse.up();
  await expect(handle(page)).toHaveCSS('cursor', 'grab');
  await expect(area(page, 'Actions')).not.toHaveCSS('cursor', 'grabbing');
});

test('11. as far as the window goes the narrower side is 360 wide, and a double-click centres it', async ({ page, helper }) => {
  await drag(page, 1000);
  expect((await widths(page)).chat).toBeCloseTo(360, 0);
  await drag(page, -1500);
  expect((await widths(page)).actions).toBeCloseTo(360, 0);
  await page.mouse.dblclick(await middle(page), 475);
  expect(await middle(page)).toBeCloseTo(960, 0);
  expect((await shares(page, helper)).at(-1)).toBe(0.5);
  expect(await videoStands(page)).toBe(true);
});

test('11. a click and at once a drag is a drag, and no double-click', async ({ page, helper }) => {
  await page.mouse.click(960, 475);
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.move(1160, 475, { steps: 5 });
  await page.mouse.up({ clickCount: 2 });
  expect(await middle(page)).toBeCloseTo(1160, 0);
  expect(await shares(page, helper)).toHaveLength(1);
});

test('11. a press on the video leaves the cursor in the box the seller types in', async ({ page, helper }) => {
  await helper.write('chat', 'Made-up words');
  const box = helperScreen(page).getByRole('textbox', { name: 'chat' });
  await box.focus();
  await drag(page, 100);
  await expect(box).toBeFocused();
});

test('11. reached by Tab, its ring is in sight on both sides of the picture, the arrows move it and Enter centres it', async ({ page, helper }) => {
  await helper.fill('run', 'run');
  await helper.fill('chat', 'chat');
  await buttonOf(page, 'run').focus();
  await page.keyboard.press('Tab');
  await expect(handle(page)).toBeFocused();
  await expect(handle(page)).toHaveAttribute('aria-valuenow', '50');
  const { left, width } = await boxOf(area(page, 'Video'));
  const beside = [left - 2, left + width + 2].flatMap((x) => [200, 475, 900].map((y) => ({ x, y })));
  expect(await coloursAt(page, beside)).toEqual(beside.map(() => [255, 213, 74]));

  await page.keyboard.press('ArrowRight');
  expect(await middle(page)).toBeCloseTo(976, 0);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  expect(await middle(page)).toBeCloseTo(944, 0);
  await page.keyboard.press('Alt+Shift+ArrowLeft');
  expect(await middle(page)).toBeCloseTo(944, 0);
  await page.keyboard.press('Enter');
  expect(await middle(page)).toBeCloseTo(960, 0);
  expect(await shares(page, helper)).toHaveLength(4);
  await page.keyboard.press('Tab');
  await expect(buttonOf(page, 'chat')).toBeFocused();
  expect(await coloursAt(page, beside)).not.toContainEqual([255, 213, 74]);
});

test('11. an arrow held down goes on, and is saved once', async ({ page, helper }) => {
  await handle(page).focus();
  await hold(page, 'ArrowRight');
  expect(await middle(page)).toBeCloseTo(960 + 11 * 16, 0);
  expect(await shares(page, helper)).toHaveLength(1);
});

test('11. after `Swap sides` each side has the width it had, and the arrows still go their way', async ({ page }) => {
  await drag(page, 200);
  const before = await widths(page);
  await swapSides(page).click();
  const after = await widths(page);
  expect(after.actions).toBeCloseTo(before.actions, 0);
  expect(after.chat).toBeCloseTo(before.chat, 0);
  expect(await middle(page)).toBeCloseTo(760, 0);
  await handle(page).focus();
  await page.keyboard.press('ArrowRight');
  expect(await middle(page)).toBeCloseTo(776, 0);
  await drag(page, -50);
  expect(await middle(page)).toBeCloseTo(726, 0);
});

test('11. a smaller window keeps the shares, down to 360 for the narrower side', async ({ page }) => {
  await drag(page, 100);
  const { actions, chat } = await widths(page);
  await page.setViewportSize({ width: 1280, height: 590 });
  const free = 1280 - (590 * 9) / 16;
  await expect.poll(async () => Math.abs((await widths(page)).actions - (free * actions) / (actions + chat))).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1920, height: 950 });
  await expect.poll(async () => Math.abs((await widths(page)).actions - actions)).toBeLessThanOrEqual(1);
  await drag(page, 100);
  await page.setViewportSize({ width: 1280, height: 590 });
  await expect.poll(async () => Math.abs((await widths(page)).chat - 360)).toBeLessThanOrEqual(1);
});

test('11. in a window 900 by 480 a drag moves nothing, and what was kept stays', async ({ page, helper }) => {
  await drag(page, 200);
  await page.setViewportSize({ width: 900, height: 480 });
  await expect.poll(() => middle(page)).toBeCloseTo(450, 0);
  await drag(page, 200);
  await drag(page, -200);
  expect(await middle(page)).toBeCloseTo(450, 0);
  expect(await shares(page, helper)).toHaveLength(1);
  await page.setViewportSize({ width: 1920, height: 950 });
  await expect.poll(() => middle(page)).toBeCloseTo(1160, 0);
});

test('11. a drag that the switch cuts off is saved, and moves nothing after', async ({ page, helper }) => {
  await pull(page, 200);
  await page.keyboard.press('F2');
  await expect(helperScreen(page)).toBeHidden();
  const kept = await shares(page, helper);
  await page.mouse.move(300, 300);
  await page.keyboard.press('F2');
  await expect(theSwitch(page)).toHaveText('Whatnot (F2)');
  await page.mouse.move(500, 300);
  expect(await middle(page)).toBeCloseTo(1160, 0);
  await page.mouse.up();
  expect(await middle(page)).toBeCloseTo(1160, 0);
  expect(kept[0]).toBeGreaterThan(0.6);
  expect(new Set(await shares(page, helper)).size).toBe(1);
});

test('11. a line in the notice keeps the share, and the video stays under the mouse', async ({ page, helper }) => {
  await pull(page, 200);
  await helper.say('news', 'Some made-up news.');
  await page.mouse.move(960 + 210, 475);
  expect(await middle(page)).toBeCloseTo(960 + 210, 0);
  await page.mouse.up();
  const { actions, chat } = await widths(page);
  await helper.unsay('Some made-up news.');
  const now = await widths(page);
  expect(now.actions / (now.actions + now.chat)).toBeCloseTo(actions / (actions + chat), 2);
});

test('11. the accessibility check finds nothing in the place', async ({ page }) => {
  await drag(page, 200);
  await handle(page).focus();
  expect(await faultsOf(page)).toEqual([]);
});
