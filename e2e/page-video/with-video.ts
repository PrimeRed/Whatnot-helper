// For this module's own tests: the fake's live screen with a place of
// the test's own on it, and the trial, the script that calls `place`.
import { join } from 'node:path';
import { expect, test as base, type CDPSession, type Page } from '@playwright/test';
import { build } from 'vite';
import { addresses, attach, nowhere, type Fake, type Options } from '../../fakes/whatnot/index';
import type { Trial } from './trial';

type Named = { [K in keyof Trial]: ReturnType<Trial[K]> };
/** The trial, as a test calls it from outside the page. */
export type Helper = { [K in keyof Trial]: () => Promise<Named[K]> };

export type Box = { left: number; top: number; width: number; height: number };
/** Nine points of a box, three by three, as shares of it. */
const NINE = [1 / 6, 1 / 2, 5 / 6].flatMap((down) => [1 / 6, 1 / 2, 5 / 6].map((right) => ({ right, down })));

/** The colour of the test's place, which the fake's picture has nowhere. */
export const LOUD = [255, 0, 255];
const [WALL, STRAP, DIAL, BENCH] = [[43, 58, 66], [91, 58, 41], [244, 239, 226], [138, 106, 74]];
/** What the fake's picture shows at the nine points. */
export const PICTURE = [WALL, STRAP, WALL, WALL, DIAL, WALL, BENCH, BENCH, BENCH];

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
async function runTrial(session: CDPSession, code: string): Promise<Helper> {
  const { frameTree } = await session.send('Page.getFrameTree');
  const { executionContextId: contextId } = await session.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id, worldName: 'the helper of the test' });
  const run = async (expression: string): Promise<unknown> => {
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', { expression, contextId, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await run(code);
  const call = <K extends keyof Trial>(name: K) => async () => (await run(`trial.${name}()`)) as Named[K];
  return { place: call('place'), stop: call('stop'), end: call('end'), whole: call('whole'), heard: call('heard') };
}

type Worker = { code: string };
type Given = {
  options: Options;
  fake: Fake;
  /** The live screen, open and with the picture playing, the place on it and the trial running. */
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
    await putPlace(page);
    const session = await page.context().newCDPSession(page);
    await use(await runTrial(session, code));
    expect(fake.refused()).toEqual([]);
  },
});

/** Puts the place where `screen`'s will lie: in an open shadow root at the page's root, over all but what Chrome lifts. */
async function putPlace(page: Page): Promise<void> {
  await page.evaluate((loud) => {
    const host = document.createElement('div');
    host.id = 'test-host';
    const place = document.createElement('div');
    place.id = 'place';
    place.style.cssText = `position: fixed; z-index: 2147483647; top: 0; left: 600px; height: 100vh; width: 56.25vh; background: rgb(${loud.join()})`;
    host.attachShadow({ mode: 'open' }).append(place);
    document.documentElement.append(host);
  }, LOUD);
}

/** Has the place's style changed. */
export async function setPlace(page: Page, style: Partial<Record<'left' | 'width', string>>): Promise<void> {
  await page.locator('#place').evaluate((place: HTMLElement, changed) => {
    Object.assign(place.style, changed);
  }, style);
}

/** Whether the page's `video` of that number plays a picture. */
export function plays(page: Page, which = 0): Promise<boolean> {
  return page.locator('video').nth(which).evaluate((video: HTMLVideoElement) => !video.paused && video.videoWidth > 0 && video.currentTime > 0);
}

/** Waits until the time of that `video` has moved on from where it is now. */
export async function expectGoesOn(page: Page, which = 0): Promise<void> {
  const now = () => page.locator('video').nth(which).evaluate((video: HTMLVideoElement) => video.currentTime);
  const then = await now();
  await expect.poll(now).toBeGreaterThan(then);
  expect(await plays(page, which)).toBe(true);
}

export function boxOf(page: Page, selector: string, which = 0): Promise<Box> {
  return page.locator(selector).nth(which).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left, top, width, height };
  });
}

/** Whether that `video` is lifted, with its box the place's: to a tenth of a pixel, as Chrome rounds both. */
export async function stands(page: Page, which = 0): Promise<boolean> {
  const [video, place] = [await boxOf(page, 'video', which), await boxOf(page, '#place')];
  const lifted = await page.locator('video').nth(which).evaluate((element) => element.matches(':popover-open'));
  return lifted && place.width > 0 && Object.entries(place).every(([side, px]) => Math.abs(video[side as keyof Box] - px) < 0.1);
}

export type State = { attributes: Record<string, string>; sheets: number };
/** The attributes of that `video`, and how many sheets the page has adopted, as the page's own world sees them. */
export function stateOf(page: Page, which = 0): Promise<State> {
  return page.locator('video').nth(which).evaluate((video) => ({
    attributes: Object.fromEntries([...video.attributes].map(({ name, value }) => [name, value])),
    sheets: document.adoptedStyleSheets.length,
  }));
}

/** The attributes that say of a `video` that the helper has it. */
export const LIFTED = { popover: 'manual', 'data-whatnot-helper-video': '' };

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

export const nineOf = ({ left, top, width, height }: Box) => NINE.map(({ right, down }) => ({ x: left + width * right, y: top + height * down }));

/** Whether the colours are these, but for what a video's own coding of them takes. */
export const alike = (seen: number[][], wanted: number[][]): boolean =>
  seen.length === wanted.length && seen.every((colour, at) => colour.every((share, light) => Math.abs(share - (wanted[at]?.[light] ?? Number.NaN)) < 16));

/** Keeps what the page's own world hears of its `video`, from now on. */
export async function listenTo(page: Page, ...types: string[]): Promise<() => Promise<string[]>> {
  const heard = await page.evaluateHandle((names) => {
    const events: string[] = [];
    const video = document.querySelector('video');
    for (const name of names) video?.addEventListener(name, () => events.push(name));
    return events;
  }, types);
  return () => heard.jsonValue();
}
