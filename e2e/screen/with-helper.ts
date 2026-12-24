// For this module's tests on the built helper: it is loaded for each,
// with a tab at the fake's live screen and the helper's screen over it.
import { expect, type Page, test as base } from '@playwright/test';
import { addresses, attach, nowhere } from '../../fakes/whatnot/index';
import { loaded, type Loaded } from '../shell/loaded';
import { helperScreen } from './hands';
import { plays, videoStands } from './with-screen';

export const WIDE = { width: 1920, height: 950 };

/** Opens the live screen in a tab of its own, with the picture playing. */
export async function openLive({ context }: Loaded): Promise<Page> {
  const page = await context.newPage();
  await page.setViewportSize(WIDE);
  await page.goto(addresses.live);
  await expect.poll(() => plays(page)).toBe(true);
  return page;
}

/** Until the helper's screen shows, with the video in its place. */
export async function expectHelper(page: Page): Promise<void> {
  await expect(helperScreen(page)).toBeVisible();
  await expect.poll(() => videoStands(page)).toBe(true);
}

type Given = {
  helper: Loaded;
  live: Page;
  /** The same live screen in a browser without the helper. */
  bare: Page;
};

export const test = base.extend<Given>({
  proxy: nowhere,
  viewport: WIDE,
  bare: async ({ context, page }, use) => {
    await attach(context);
    await page.goto(addresses.live);
    await expect.poll(() => plays(page)).toBe(true);
    await use(page);
  },
  helper: async ({}, use) => {
    const helper = await loaded();
    await use(helper);
    await helper.close();
  },
  live: async ({ helper }, use) => {
    const page = await openLive(helper);
    await expectHelper(page);
    await use(page);
  },
});

/** The page's own link to its other screen, which loads no page. */
export const linkOf = (page: Page) => page.getByRole('banner').getByRole('link');

/** Follows it by a script: a mouse would press what the helper has over it. */
export async function follow(page: Page, to: string): Promise<void> {
  await linkOf(page).evaluate((link: HTMLElement) => {
    link.click();
  });
  await expect(page).toHaveURL(to);
}
