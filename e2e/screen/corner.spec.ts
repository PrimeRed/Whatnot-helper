// Acceptance lines 1, 3, 4 and 8 of docs/modules/screen.md, of the box
// in the corner: it is in one spot on both screens, and on Whatnot's
// own it is reached by keys, and has the notice above it.
import { expect, type Page } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { area, type Box, boxOf, corner, cornerButton, drag, faultsOf, fillAll, near, swapSides, test as trial } from './with-screen';
import { expectHelper, linkOf, test } from './with-helper';

const captureOf = (page: Page) => page.getByRole('button', { name: 'Capture', exact: true });
const stopOf = (page: Page) => page.getByRole('button', { name: 'stop', exact: true });

/** Puts a button 187 px wide into `stop`, as `stop-all` will have it. */
const putStop = (page: Page) => captureOf(page).evaluate((button) => {
  const stop = document.createElement('button');
  stop.textContent = 'stop';
  stop.style.width = '187px';
  (button.getRootNode() as ShadowRoot).querySelector('[data-place="stop"]')?.append(stop);
});

/** Whether no part of a button is cut off by the box or by the window. */
const whole = ({ left, top, width, height }: Box, box: Box): boolean =>
  left >= box.left && top >= box.top && left + width <= box.left + box.width && top + height <= box.top + box.height;

// How far the video is dragged first, and how wide the left side then is.
const [CENTRED, ASIDE] = [['1. ', 0], ['11. with the video as far to the left as it goes, ', -2000]] as const;
for (const [wide, high, [name, by], side] of [
  [1920, 950, CENTRED, 693], [1280, 590, CENTRED, 474], [900, 480, CENTRED, 315],
  [1920, 950, ASIDE, 360], [1280, 590, ASIDE, 360], [900, 480, ASIDE, 315],
] as const) {
  test(`${name}in a window ${String(wide)} by ${String(high)} the box is in one spot on both screens and after a swap`, async ({ live }) => {
    await live.setViewportSize({ width: wide, height: high });
    await expectHelper(live);
    const atCorner = await boxOf(captureOf(live));
    expect([Math.round(atCorner.left), Math.round(atCorner.top + atCorner.height)]).toEqual([8, high - 8]);
    await putStop(live);

    const spots: Box[] = [];
    const look = async (buttons: Box[]) => {
      const box = await boxOf(corner(live, 'Helper'));
      expect(near(box, { ...box, left: 0, top: high - box.height })).toBe(true);
      expect(Math.round(box.height)).toBeLessThanOrEqual(104);
      const [stop, tool] = [await boxOf(stopOf(live)), await boxOf(captureOf(live))];
      expect(near(stop, { left: 8, top: high - 8 - 40, width: 187, height: 40 })).toBe(true);
      expect(near(tool, { ...tool, left: 8 + 187 + 8, top: high - 8 - 40 })).toBe(true);
      const turn = await boxOf(theSwitch(live));
      for (const button of [stop, tool, turn, ...buttons]) expect(whole(button, box), JSON.stringify([button, box])).toBe(true);
      spots.push(turn);
    };
    // With the actions on the one side, and then on the other.
    for (const onLeft of ['Actions', 'Chat'] as const) {
      await drag(live, by);
      const { left, width } = await boxOf(area(live, onLeft));
      expect(left).toBe(0);
      expect(Math.abs(width - side)).toBeLessThanOrEqual(1);
      await look([await boxOf(swapSides(live))]);
      await live.keyboard.press('F2');
      await expect(helperScreen(live)).toBeHidden();
      await look([]);
      await live.keyboard.press('F2');
      await expectHelper(live);
      await swapSides(live).click();
    }
    expect(spots.every((spot) => near(spot, spots[0] ?? spot)), JSON.stringify(spots)).toBe(true);
  });
}

test("1. on Whatnot's own screen every other point is the page's", async ({ live }) => {
  await live.keyboard.press('F2');
  const { left, top, width, height } = await boxOf(corner(live, 'Helper'));
  const hits = (points: number[][]) => live.evaluate((all) => all.map(([x = 0, y = 0]) => Boolean(document.elementFromPoint(x, y)?.shadowRoot)), points);
  expect(await hits([[left + 3, top + height / 2], [left + width / 2, top + 3]])).toEqual([true, true]);
  expect(await hits([[left + width + 3, top + height / 2], [left + 3, top - 3], [960, 475], [1900, 940], [10, 10]])).toEqual([false, false, false, false, false]);
  await expect(swapSides(live)).toHaveCount(0);
  await expect(cornerButton(live, 'Swap sides')).toHaveCount(0);
});

test("3. on Whatnot's own screen Tab reaches the box's buttons, each with its ring, and Enter presses the switch", async ({ live }) => {
  await live.keyboard.press('F2');
  await linkOf(live).focus();
  for (const button of [captureOf(live), theSwitch(live)]) {
    await expect(async () => {
      await live.keyboard.press('Tab');
      await expect(button).toBeFocused({ timeout: 50 });
    }).toPass();
    expect(await button.evaluate((element) => Number.parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThanOrEqual(3);
  }
  await live.keyboard.press('Enter');
  await expectHelper(live);
});

trial.describe("on Whatnot's own screen, with lines in the notice", () => {
  trial.beforeEach(async ({ page, helper }) => {
    await helper.keeps();
    await fillAll(helper);
    await page.keyboard.press('F2');
    await expect(helperScreen(page)).toBeHidden();
  });

  trial('8. the lines show above the box, 480 px wide at most, and go as ever', async ({ page, helper }) => {
    await helper.say('news', 'One.');
    await helper.say('fault', `Two. ${'Made-up words. '.repeat(20)}`);
    await expect(corner(page, 'Notice').locator('p')).toHaveText([/^One\.$/, /^Two\./]);
    const [notice, box] = [await boxOf(corner(page, 'Notice')), await boxOf(corner(page, 'Helper'))];
    expect(notice.left).toBe(0);
    expect(notice.width).toBeCloseTo(480, 0);
    expect(notice.top + notice.height).toBeCloseTo(box.top, 0);
    expect(near(box, { ...box, left: 0, top: 950 - box.height })).toBe(true);
    await page.keyboard.press('F2');
    // They go along to the helper's screen, and back.
    await expect(helperScreen(page).getByRole('region', { name: 'Notice' }).locator('p')).toHaveCount(2);
    await helper.unsay('One.');
    await page.keyboard.press('F2');
    await expect(corner(page, 'Notice').locator('p')).toHaveText([/^Two\./]);
  });

  trial("4. a sheet of the page's changes nothing of the corner", async ({ page, helper }) => {
    await helper.say('news', 'Some made-up news.');
    const looks = async () => {
      const all: unknown[] = [];
      for (const one of [corner(page, 'Notice'), corner(page, 'Helper'), cornerButton(page, 'stop'), theSwitch(page)]) {
        all.push(await one.evaluate((element) => {
          const { left, top, width, height } = element.getBoundingClientRect();
          const { fontSize, fontFamily, color, backgroundColor, borderTopWidth } = getComputedStyle(element);
          return { left, top, width, height, fontSize, fontFamily, color, backgroundColor, borderTopWidth };
        }));
      }
      return all;
    };
    const before = await looks();
    await page.addStyleTag({ content: `
      html { font-size: 30px !important; }
      * { color: lime !important; font: italic 40px serif !important; border: 5px solid red !important; margin: 7px !important; }
      div { display: none !important; }` });
    await expect(page.locator('main')).toHaveCSS('color', 'rgb(0, 255, 0)');
    expect(await looks()).toEqual(before);
  });

  trial('3. the accessibility check finds nothing, with lines and without', async ({ page, helper }) => {
    expect(await faultsOf(page)).toEqual([]);
    await helper.say('fault', 'A made-up fault.');
    await helper.say('news', 'Some made-up news.');
    expect(await faultsOf(page)).toEqual([]);
  });
});
