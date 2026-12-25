// For this module's own tests: the fake Whatnot drawn from the project's
// own make, and `screen` with the quiet chat on it in a world of its own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Locator, type Page, test as base } from '@playwright/test';
import { build } from 'vite';
import { addresses, attach, type Fake, type Happening, type Make, nowhere, type Show, standard } from '../../fakes/whatnot/index';
import { helperScreen } from '../screen/hands';
import type { Trial } from './trial';

const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;

/** The trial, as a test calls it from outside the page. */
export type Helper = { [K in keyof Trial]: (...given: Parameters<Trial[K]>) => Promise<ReturnType<Trial[K]>> };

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
    (await run(`trial.${name}(${given.map((one) => JSON.stringify(one)).join()})`)) as ReturnType<Trial[K]>;
  return { begin: call('begin'), answer: call('answer'), say: call('say'), unsay: call('unsay'), twoMinutes: call('twoMinutes') };
}

type Worker = { code: string };
type Given = {
  plays: Show;
  /** What the background part has kept of the switch. Without it nobody answers an ask. */
  kept: { readonly joins: boolean } | undefined;
  fake: Fake;
  helper: Helper;
};

export const test = base.extend<Given, Worker>({
  code: [async ({}, use) => {
    await use(await bundled());
  }, { scope: 'worker' }],
  proxy: nowhere,
  viewport: { width: 1920, height: 950 },
  plays: [standard, { option: true }],
  kept: [undefined, { option: true }],
  fake: async ({ context, plays }, use) => {
    await use(await attach(context, { show: plays, make }));
  },
  // For every test here, also one that asks nothing of it.
  helper: [async ({ page, fake, code, kept }, use) => {
    await page.goto(addresses.live);
    await expect.poll(() => page.locator('video').evaluateAll((all) => all.some((one) => !(one as HTMLVideoElement).paused && (one as HTMLVideoElement).videoWidth > 0))).toBe(true);
    const helper = await runTrial(page, code);
    await helper.begin(kept);
    await expect(helperScreen(page)).toBeVisible();
    await use(helper);
    expect(fake.refused()).toEqual([]);
  }, { auto: true }],
});

/** A show of a test's own, from what happens in it. */
export const showOf = (happenings: readonly Happening[]): Show => ({ ...standard, happenings });
/** So many messages at one time, numbered from the first on. */
export const says = (at: number, count: number, from = 1): Happening[] =>
  Array.from({ length: count }, (_, one) => ({ at, kind: 'say', who: 'tidewater_lee', text: `line ${String(from + one)}` }) as const);
export const joinsOf = (at: number, count: number, from = 1): Happening[] =>
  Array.from({ length: count }, (_, one) => ({ at, kind: 'join', who: `viewer${String(from + one)}` }) as const);

/** The chat's side of the helper's screen. */
export const chat = (page: Page): Locator => helperScreen(page).getByRole('region', { name: 'Chat', exact: true });
export const list = (page: Page): Locator => chat(page).getByRole('log', { name: 'Chat messages', exact: true });
export const theJoins = (page: Page): Locator => chat(page).getByRole('switch', { name: 'Show joins', exact: true });
export const jump = (page: Page): Locator => chat(page).getByRole('button', { name: /^(Jump to newest|[\d,]+ new)$/ });
export const count = (page: Page): Locator => chat(page).getByText(/^[\d,]+ hidden$/);

/** What the list shows, line by line. */
export const shown = (page: Page): Promise<string[]> => list(page).evaluate((element) => Array.from(element.children, (line) => line.textContent));

export type Stands = {
  /** The first line in sight, and how far under the list's top it begins. */
  first: string;
  top: number;
  /** The last line of all, and how far under the list's foot it ends. */
  last: string;
  under: number;
};
/** Where the list stands, once what the page has to draw is drawn. */
export const standsAt = (page: Page): Promise<Stands> => list(page).evaluate(async (element) => {
  await new Promise((done) => {
    requestAnimationFrame(() => requestAnimationFrame(done));
  });
  const box = element.getBoundingClientRect();
  const lines = [...element.children];
  const first = lines.find((line) => line.getBoundingClientRect().bottom > box.top + 0.5);
  const last = lines.at(-1);
  return {
    first: first?.textContent ?? '',
    top: (first?.getBoundingClientRect().top ?? 0) - box.top,
    last: last?.textContent ?? '',
    under: (last?.getBoundingClientRect().bottom ?? 0) - box.bottom,
  };
});

/** Holds that the newest line is whole at the list's foot, and that no button shows. */
export async function expectNewest(page: Page, last: string): Promise<void> {
  await expect(jump(page)).toHaveCount(0);
  const stands = await standsAt(page);
  expect(stands.last).toBe(last);
  expect(Math.abs(stands.under)).toBeLessThanOrEqual(2);
}

/** Holds that the list stands as it did, to within a pixel. */
export async function expectStill(page: Page, before: Stands): Promise<void> {
  const now = await standsAt(page);
  expect(now.first).toBe(before.first);
  expect(Math.abs(now.top - before.top)).toBeLessThanOrEqual(1);
}

/** Turns the wheel over the list, so far down, or up where it is less than nothing, and gives where the list then rests. */
export async function wheel(page: Page, by: number): Promise<Stands> {
  await list(page).hover();
  const before = await list(page).evaluate((element) => element.scrollTop);
  await page.mouse.wheel(0, by);
  await expect.poll(() => list(page).evaluate((element) => element.scrollTop)).not.toBe(before);
  return rested(page);
}

/** Where the list stands once no scroll is under way: Chrome draws one out over some frames. */
export async function rested(page: Page): Promise<Stands> {
  await list(page).evaluate(async (element) => {
    let [last, same] = [Number.NaN, 0];
    while (same < 10) {
      await new Promise(requestAnimationFrame);
      same = element.scrollTop === last ? same + 1 : 0;
      last = element.scrollTop;
    }
  });
  return standsAt(page);
}

/** What has the focus in the helper's screen: its role, or the element's name. */
export const focused = (page: Page): Promise<string> => page.evaluate(() => {
  const at = document.activeElement?.shadowRoot?.activeElement;
  return at?.getAttribute('role') ?? at?.localName ?? 'nothing';
});
