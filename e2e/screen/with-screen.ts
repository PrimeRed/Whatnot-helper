// For this module's own tests: the fake's live screen with the trial
// running on it, the script that starts `screen` and calls its face.
import { join } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page, test as base } from '@playwright/test';
import { build } from 'vite';
import { addresses, attach, type Fake, nowhere, type Options } from '../../fakes/whatnot/index';
import { helperScreen, theSwitch } from './hands';
import type { Trial } from './trial';

/** The trial, as a test calls it from outside the page. */
export type Helper = { [K in keyof Trial]: (...given: Parameters<Trial[K]>) => Promise<ReturnType<Trial[K]>> } & {
  /** What a `fill` was answered before the part had started. */
  early(): Promise<string>;
};

export type Box = { left: number; top: number; width: number; height: number };

async function bundled(): Promise<string> {
  const made = await build({
    configFile: false,
    logLevel: 'silent',
    resolve: { alias: { '@': join(import.meta.dirname, '../../src') } },
    build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, 'trial.ts'), formats: ['iife'], name: 'made' } },
  });
  const [one] = [made].flat();
  if (!one || !('output' in one)) throw new Error('Vite gave no single bundle.');
  return one.output[0].code;
}

/** Runs the bundle in a world of its own in the page's top frame. */
async function runTrial(page: Page, code: string): Promise<Helper> {
  const session = await page.context().newCDPSession(page);
  const { frameTree } = await session.send('Page.getFrameTree');
  const { executionContextId: contextId } = await session.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id, worldName: 'the helper of the test' });
  const run = async (expression: string): Promise<unknown> => {
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', { expression, contextId, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await run(code);
  const call = <K extends keyof Trial>(name: K) => async (...given: Parameters<Trial[K]>) =>
    (await run(`trial.${name}(${given.map((one) => (one === undefined ? 'undefined' : JSON.stringify(one))).join()})`)) as ReturnType<Trial[K]>;
  return {
    fill: call('fill'), write: call('write'), leave: call('leave'), say: call('say'), unsay: call('unsay'), keeps: call('keeps'), saves: call('saves'), end: call('end'),
    early: async () => (await run('early')) as string,
  };
}

type Worker = { code: string };
type Given = {
  options: Options;
  fake: Fake;
  /** The live screen, open and with the picture playing, and the helper's screen over it. */
  helper: Helper;
};

export const test = base.extend<Given, Worker>({
  code: [async ({}, use) => {
    await use(await bundled());
  }, { scope: 'worker' }],
  proxy: nowhere,
  viewport: { width: 1920, height: 950 },
  options: [{}, { option: true }],
  fake: async ({ context, options }, use) => {
    await use(await attach(context, options));
  },
  helper: async ({ page, fake, code }, use) => {
    await page.goto(addresses.live);
    await expect.poll(() => plays(page)).toBe(true);
    const helper = await runTrial(page, code);
    await expect(helperScreen(page)).toBeVisible();
    await expect.poll(() => videoStands(page)).toBe(true);
    await use(helper);
    expect(fake.refused()).toEqual([]);
  },
});

export const plays = (page: Page): Promise<boolean> =>
  page.locator('video').first().evaluate((video: HTMLVideoElement) => !video.paused && video.videoWidth > 0 && video.currentTime > 0);

/** What has the focus: the words of a button of the helper's, or what else it is. */
export const focused = (page: Page): Promise<string> => page.evaluate(() => {
  let at = document.activeElement;
  const inHelper = Boolean(at?.shadowRoot);
  while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
  if (at === document.body || at === document.documentElement) return 'nothing';
  return inHelper ? (at?.localName === 'button' ? at.textContent : `the helper's ${at?.localName ?? ''}`) : `the page's ${at?.localName ?? ''}`;
});

/** Presses a key as often as told, and gives what had the focus after each. */
export async function walk(page: Page, key: string, steps: number): Promise<string[]> {
  const seen: string[] = [];
  for (let step = 0; step < steps; step += 1) {
    await page.keyboard.press(key);
    seen.push(await focused(page));
  }
  return seen;
}

/** Holds a key down for ten of its repeats, and lets it go. */
export async function hold(page: Page, key: string): Promise<void> {
  for (let press = 0; press < 11; press += 1) await page.keyboard.down(key);
  await page.keyboard.up(key);
}

/** The areas, by what a screen reader calls them. */
export const area = (page: Page, name: 'Notice' | 'Status' | 'Video' | 'Chat' | 'Actions' | 'Helper'): Locator =>
  helperScreen(page).getByRole('region', { name, exact: true });
/** The corner that shows on Whatnot's own screen: its notice and its box. */
export const corner = (page: Page, name: 'Notice' | 'Helper'): Locator => page.getByRole('region', { name, exact: true });
/** A button of the helper's, on whichever screen shows. */
export const cornerButton = (page: Page, name: string): Locator => corner(page, 'Helper').getByRole('button', { name, exact: true });
export const swapSides = (page: Page): Locator => helperScreen(page).getByRole('button', { name: 'Swap sides', exact: true });
export const buttonOf = (page: Page, name: string): Locator => helperScreen(page).getByRole('button', { name, exact: true });

/** The video's place, as what the seller drags. */
export const handle = (page: Page): Locator =>
  helperScreen(page).getByRole('separator', { name: 'Video. The left and right arrows move it, Enter centres it.', exact: true });

/** Takes hold of the picture and drags it that far, right or left, in ten steps. The mouse stays down. */
export async function pull(page: Page, by: number): Promise<void> {
  const { left, top, width, height } = await boxOf(area(page, 'Video'));
  const [x, y] = [left + width / 2, top + height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + by, y, { steps: 10 });
}

/** Drags the picture that far, and lets it go. */
export async function drag(page: Page, by: number): Promise<void> {
  await pull(page, by);
  await page.mouse.up();
}

export function boxOf(locator: Locator): Promise<Box> {
  return locator.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left, top, width, height };
  });
}

/** Whether two boxes are the same, within a pixel. */
export const near = (a: Box, b: Box): boolean => (['left', 'top', 'width', 'height'] as const).every((side) => Math.abs(a[side] - b[side]) <= 1);

/** Whether Whatnot's `video` is lifted, over the place for it. */
export async function videoStands(page: Page): Promise<boolean> {
  const lifted = await page.locator('video').first().evaluate((video) => video.matches(':popover-open'));
  const place = await boxOf(area(page, 'Video'));
  return lifted && place.width > 0 && near(await boxOf(page.locator('video').first()), place);
}

/** Puts a button into every place, each with its place's name. */
export const PLACES = ['status', 'run', 'chat', 'questions', 'stop', 'tools'] as const;
export async function fillAll(helper: Helper, styles?: string): Promise<void> {
  for (const place of PLACES) expect(await helper.fill(place, place, styles)).toBe('ok');
}

/** How many elements with a shadow root the page has: the fake has none of its own. */
export const helpersOwn = (page: Page): Promise<number> =>
  page.evaluate(() => [...document.querySelectorAll('*')].filter(({ shadowRoot }) => shadowRoot !== null).length);

/**
 * What the accessibility check finds in the helper's element, on
 * whichever screen shows, each by its rule. It measures no contrast
 * outside the page's `body` (tried by `page-capture`), so for that rule
 * alone a copy of all that is in the element, styles and all, is made
 * there.
 */
export async function faultsOf(page: Page): Promise<string[]> {
  await theSwitch(page).evaluate((button) => {
    (button.getRootNode() as ShadowRoot).host.setAttribute('data-found-by-test', '');
  });
  const inPlace = await new AxeBuilder({ page }).include('[data-found-by-test]').analyze();
  await theSwitch(page).evaluate((button) => {
    const root = button.getRootNode() as ShadowRoot;
    const copy = document.createElement('div');
    copy.id = 'copied-by-test';
    const shadow = copy.attachShadow({ mode: 'open' });
    shadow.adoptedStyleSheets = [...root.adoptedStyleSheets].map((sheet) => {
      const same = new CSSStyleSheet();
      same.replaceSync([...sheet.cssRules].map(({ cssText }) => cssText).join('\n'));
      return same;
    });
    document.body.append(copy);
    for (const child of root.children) {
      const again = child.cloneNode(true) as HTMLElement;
      const lifted = again.hasAttribute('open');
      again.removeAttribute('open');
      shadow.append(again);
      if (lifted) (again as HTMLDialogElement).showModal();
    }
  });
  const contrast = await new AxeBuilder({ page }).include('#copied-by-test').withRules('color-contrast').analyze();
  await page.locator('#copied-by-test').evaluate((copy) => {
    copy.remove();
  });
  // Both did look into the element.
  expect(inPlace.passes.map(({ id }) => id)).toContain('button-name');
  expect(contrast.passes.map(({ id }) => id)).toEqual(['color-contrast']);
  expect(contrast.incomplete).toEqual([]);
  return [...inPlace.violations, ...contrast.violations].map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join()}`);
}

/** The colours that a picture of the screen has at these points. */
export async function coloursAt(page: Page, points: { x: number; y: number }[]): Promise<number[][]> {
  const picture = (await page.screenshot()).toString('base64');
  const reader = await page.context().newPage();
  try {
    return await reader.evaluate(async ({ source, dots }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const brush = canvas.getContext('2d');
      brush?.drawImage(image, 0, 0);
      return dots.map(({ x, y }) => [...(brush?.getImageData(Math.round(x), Math.round(y), 1, 1).data ?? [])].slice(0, 3));
    }, { source: `data:image/png;base64,${picture}`, dots: points });
  } finally {
    await reader.close();
  }
}

/** Nine points of a box, three by three. */
export const nineOf = ({ left, top, width, height }: Box): { x: number; y: number }[] =>
  [1 / 6, 1 / 2, 5 / 6].flatMap((down) => [1 / 6, 1 / 2, 5 / 6].map((right) => ({ x: left + width * right, y: top + height * down })));

const [WALL, STRAP, DIAL, BENCH] = [[43, 58, 66], [91, 58, 41], [244, 239, 226], [138, 106, 74]];
/** Whether these are what the fake's picture shows at the nine points, but for what a video's own coding takes. */
export const isPicture = (seen: number[][]): boolean => {
  const wanted = [WALL, STRAP, WALL, WALL, DIAL, WALL, BENCH, BENCH, BENCH];
  return seen.length === wanted.length && seen.every((colour, at) => colour.every((share, light) => Math.abs(share - (wanted[at]?.[light] ?? Number.NaN)) < 16));
};
