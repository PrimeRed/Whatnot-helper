// For this module's own tests: the helper loaded for each of them, and
// closed after it, and the few steps that they share.
import { expect, test as base, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { loaded, type Loaded, type LoadedOptions } from './loaded';

export const MARK = 'data-whatnot-helper';

/** A host that is not Whatnot's. */
export const FAR = 'https://far.elsewhere.example';

type Load = (options?: LoadedOptions) => Promise<Loaded>;

export const test = base.extend<{ load: Load; helper: Loaded }>({
  /** Loads the helper once more, as the test says. */
  load: async ({}, use) => {
    const all: Loaded[] = [];
    await use(async (options) => {
      const one = await loaded(options);
      all.push(one);
      return one;
    });
    for (const one of all) await one.close();
  },
  helper: async ({ load }, use) => {
    await use(await load());
  },
});

/** Opens an address in a tab of its own. */
export async function openAt(helper: Loaded, address: string): Promise<Page> {
  const page = await helper.context.newPage();
  await page.goto(address);
  return page;
}

/** Opens the live screen, and waits until the helper is on. */
export async function openOn(helper: Loaded): Promise<Page> {
  const page = await openAt(helper, addresses.live);
  await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
  return page;
}

/**
 * Follows the page's own link to its other screen, which loads no page.
 * A script presses it: a mouse would press what the helper has over it.
 */
export async function follow(page: Page): Promise<void> {
  await page.getByRole('banner').getByRole('link').evaluate((link: HTMLElement) => {
    link.click();
  });
}

/** How many elements of the helper's own the page has, each by its shadow root: the fake has none. */
export const helpersOwn = (page: Page): Promise<number> =>
  page.evaluate(() => [...document.querySelectorAll('*')].filter(({ shadowRoot }) => shadowRoot !== null).length);
