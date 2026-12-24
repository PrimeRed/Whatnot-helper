// Acceptance line 1 of docs/modules/screen.md: everything fits with no
// scrolling, and nothing covers the video. The box beside Capture, on
// both screens, is in corner.spec.ts.
import { expect, type Page } from '@playwright/test';
import { helperScreen, theSwitch } from './hands';
import { area, type Box, boxOf, buttonOf, coloursAt, fillAll, isPicture, near, nineOf, swapSides, test, videoStands } from './with-screen';

type Areas = { video: Box; status: Box; run: Box; actions: Box; chat: Box; talk: Box; questions: Box; box: Box };

/** Where the layout's rule has each area, with no line in the notice. `foot` is the box's height. */
function layoutOf(wide: number, high: number, actions: 'left' | 'right', foot: number): Areas {
  const video = (high * 9) / 16;
  const side = (wide - video) / 2;
  const far = side + video;
  const left = (its: boolean) => (its ? 0 : far);
  const highOf = (its: boolean) => (its ? high - foot : high);
  const isLeft = actions === 'left';
  const chatHigh = highOf(!isLeft);
  return {
    video: { left: side, top: 0, width: video, height: high },
    actions: { left: left(isLeft), top: 0, width: side, height: highOf(isLeft) },
    status: { left: left(isLeft), top: 0, width: side, height: 120 },
    // The half nearest the video, over the strip of 72.
    run: { left: isLeft ? side / 2 : far, top: 120, width: side / 2, height: highOf(isLeft) - 120 - 72 },
    chat: { left: left(!isLeft), top: 0, width: side, height: chatHigh },
    talk: { left: left(!isLeft), top: 0, width: side, height: (chatHigh * 2) / 3 },
    questions: { left: left(!isLeft), top: (chatHigh * 2) / 3, width: side, height: chatHigh / 3 },
    box: { left: 0, top: high - foot, width: side, height: foot },
  };
}

async function areasOf(page: Page): Promise<Areas> {
  const place = (name: string) => boxOf(buttonOf(page, name).locator('..'));
  return {
    video: await boxOf(area(page, 'Video')),
    actions: await boxOf(area(page, 'Actions')),
    status: await boxOf(area(page, 'Status')),
    run: await place('run'),
    chat: await boxOf(area(page, 'Chat')),
    talk: await place('chat'),
    questions: await place('questions'),
    box: await boxOf(area(page, 'Helper')),
  };
}

/** The areas that are not where they should be. */
const wrong = (seen: Areas, wanted: Areas): string[] =>
  Object.entries(wanted).flatMap(([name, box]) => (near(seen[name as keyof Areas], box) ? [] : [`${name}: ${JSON.stringify(seen[name as keyof Areas])}, not ${JSON.stringify(box)}`]));

/** Whether any two of the areas that share the screen lie over each other, by more than a pixel. */
const overlap = ({ video, status, run, talk, questions, box }: Areas): boolean => {
  const all = [video, status, run, talk, questions, box];
  return all.some((a, at) => all.slice(at + 1).some((b) =>
    Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left) > 1 && Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top) > 1));
};

/** Whatever in the helper's screen has more to scroll than it shows. */
const scrolls = (page: Page): Promise<string[]> => helperScreen(page).evaluate((dialog) =>
  [dialog, ...dialog.querySelectorAll('*')]
    .filter((one) => one.scrollHeight > one.clientHeight + 1 || one.scrollWidth > one.clientWidth + 1)
    .filter((one) => getComputedStyle(one).display !== 'inline')
    .map((one) => one.outerHTML.slice(0, 80)));

for (const [wide, high] of [[1920, 950], [1280, 590], [900, 480]] as const) {
  test.describe(`1. in a window ${String(wide)} by ${String(high)}`, () => {
    test.use({ viewport: { width: wide, height: high } });

    test('each area is where the layout has it on either side, and nothing scrolls', async ({ page, helper }) => {
      await helper.keeps();
      await fillAll(helper);
      expect(near(await boxOf(helperScreen(page)), { left: 0, top: 0, width: wide, height: high })).toBe(true);
      for (const actions of ['left', 'right'] as const) {
        await expect(async () => {
          const seen = await areasOf(page);
          expect([56, 104]).toContain(Math.round(seen.box.height));
          expect(wrong(seen, layoutOf(wide, high, actions, seen.box.height))).toEqual([]);
          expect(overlap(seen)).toBe(false);
        }).toPass({ timeout: 5000 });
        expect(await scrolls(page)).toEqual([]);
        expect(await videoStands(page)).toBe(true);
        await swapSides(page).click();
      }
    });

    test('what is in `stop` is at the very corner, and no button is cut off', async ({ page, helper }) => {
      await helper.keeps();
      await helper.fill('stop', 'stop', 'button { box-sizing: border-box }');
      await helper.fill('tools', 'tools');
      await buttonOf(page, 'stop').evaluate((button: HTMLElement) => {
        button.style.width = '187px';
      });
      for (const actions of ['Actions', 'Chat'] as const) {
        expect((await boxOf(area(page, actions))).left).toBe(0);
        const [stop, tools, box] = [await boxOf(buttonOf(page, 'stop')), await boxOf(buttonOf(page, 'tools')), await boxOf(area(page, 'Helper'))];
        expect(near(stop, { left: 8, top: high - 8 - 40, width: 187, height: 40 })).toBe(true);
        expect(near(tools, { ...tools, left: 8 + 187 + 8, top: high - 8 - 40 })).toBe(true);
        const swap = await boxOf(swapSides(page));
        expect(swap.top).toBeGreaterThanOrEqual(box.top + 7);
        expect(swap.left + swap.width).toBeLessThanOrEqual(box.left + box.width - 7);
        expect(Math.round(box.height)).toBeLessThanOrEqual(104);
        await swapSides(page).click();
      }
    });

    test('an empty `stop` leaves no gap', async ({ page, helper }) => {
      await helper.fill('tools', 'tools');
      const { left, top } = await boxOf(buttonOf(page, 'tools'));
      expect([Math.round(left), Math.round(top)]).toEqual([8, high - 8 - 40]);
    });
  });

  for (const picture of [1080, 720] as const) {
    test.describe(`1. a picture ${String(picture)} wide, in a window ${String(wide)} by ${String(high)}`, () => {
      test.use({ viewport: { width: wide, height: high }, options: { picture } });

      test("nothing covers the video", async ({ page, helper }) => {
        await fillAll(helper);
        await expect.poll(() => videoStands(page)).toBe(true);
        const seen = await coloursAt(page, nineOf(await boxOf(area(page, 'Video'))));
        expect(isPicture(seen), JSON.stringify(seen)).toBe(true);
      });
    });
  }
}

test.describe('1. in a window 800 by 400', () => {
  test.use({ viewport: { width: 800, height: 400 } });

  test('the screen scrolls, and each control is brought into sight by keys alone', async ({ page, helper }) => {
    await fillAll(helper);
    const scrolled = await helperScreen(page).evaluate((dialog) => [dialog.scrollWidth, dialog.scrollHeight, dialog.clientWidth, dialog.clientHeight]);
    expect(scrolled).toEqual([900, 480, 800, 400]);
    for (const button of [...['status', 'run', 'chat', 'questions', 'stop', 'tools'].map((name) => buttonOf(page, name)), theSwitch(page), swapSides(page)]) {
      await expect(async () => {
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused({ timeout: 50 });
      }).toPass();
      await expect(button).toBeInViewport({ ratio: 1 });
    }
  });
});

test("the wheel moves nothing of Whatnot's page beneath", async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  await page.evaluate(() => {
    document.body.style.minHeight = '5000px';
  });
  for (const name of ['Video', 'Chat', 'Actions'] as const) {
    const { left, top, width, height } = await boxOf(area(page, name));
    await page.mouse.move(left + width / 2, top + height / 2);
    await page.mouse.wheel(0, 600);
  }
  // The wheel's work is done within a few frames.
  await page.evaluate(() => new Promise<void>((done) => {
    let left = 30;
    const next = () => {
      left -= 1;
      if (left === 0) done();
      else requestAnimationFrame(next);
    };
    next();
  }));
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
