// For this module's own tests: the fake Whatnot drawn from the project's
// own make, and `screen` with the questions on it in a world of its own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Locator, type Page, test as base } from '@playwright/test';
import { build } from 'vite';
import { addresses, attach, type Fake, type Happening, type Make, nowhere, type Show, standard } from '../../fakes/whatnot/index';
import { helperScreen } from '../screen/hands';
import { openQuestions } from './hands';

const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;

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
async function runTrial(page: Page, code: string): Promise<void> {
  const session = await page.context().newCDPSession(page);
  const { frameTree } = await session.send('Page.getFrameTree');
  const { executionContextId: contextId } = await session.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id, worldName: 'the helper of the test' });
  const { exceptionDetails } = await session.send('Runtime.evaluate', { expression: code, contextId });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  await session.detach();
}

type Worker = { code: string };
type Given = {
  plays: Show;
  fake: Fake;
  /** Starts the parts on the page as it stands: once for each load of it. */
  begin: () => Promise<void>;
};

export const test = base.extend<Given, Worker>({
  code: [async ({}, use) => {
    await use(await bundled());
  }, { scope: 'worker' }],
  proxy: nowhere,
  viewport: { width: 1920, height: 950 },
  plays: [standard, { option: true }],
  fake: async ({ context, plays }, use) => {
    await use(await attach(context, { show: plays, make }));
  },
  // For every test here, also one that asks nothing of it.
  begin: [async ({ page, fake, code }, use) => {
    const begin = async () => {
      await expect.poll(() => page.locator('video').evaluateAll((all) => all.some((one) => !(one as HTMLVideoElement).paused && (one as HTMLVideoElement).videoWidth > 0))).toBe(true);
      await runTrial(page, code);
      await expect(helperScreen(page)).toBeVisible();
    };
    await page.goto(addresses.live);
    await begin();
    await use(begin);
    expect(fake.refused()).toEqual([]);
  }, { auto: true }],
});

/** A show of a test's own, from what happens in it. */
export const showOf = (happenings: readonly Happening[]): Show => ({ ...standard, happenings });
/** So many questions at one time, numbered from the first on. */
export const asked = (at: number, count: number, from = 1): Happening[] =>
  Array.from({ length: count }, (_, one) => ({ at, kind: 'say', who: 'tidewater_lee', text: `question ${String(from + one)}?` }) as const);

/** The place that `screen` gives, with all that the module drew. */
export const place = (page: Page): Locator => helperScreen(page).locator('[data-place="questions"]');
export const list = (page: Page): Locator => place(page).getByRole('list', { name: 'Open questions', exact: true });
export const undo = (page: Page): Locator => place(page).getByRole('button', { name: 'Undo', exact: true });
export const count = (page: Page): Locator => place(page).getByRole('status');
export const off = (page: Page): Locator => place(page).getByText("The chat is off. No new question shows here until the helper finds Whatnot's chat again.", { exact: true });

/** The open questions as the list shows them, each its name and its words, without the sign on the tick. */
export const shown = async (page: Page): Promise<string[]> => (await openQuestions(page).allTextContents()).map((words) => words.replace(/^✓/, ''));

export type Box = { x: number; y: number; width: number; height: number };
/** Where an element stands in the window. */
export async function boxOf(one: Locator): Promise<Box> {
  const box = await one.boundingBox();
  if (!box) throw new Error('What is looked for has no box in the page.');
  return box;
}
