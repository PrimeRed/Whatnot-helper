// For this module's own tests: the helper loaded for each of them, and
// what they share of the button and its line, both found by their
// words, in whichever seat the button is.
import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { loaded, type Loaded } from '../shell/loaded';

export const COPIED = /^Copy made: (whatnot-page-\d{4}-\d\d-\d\d-\d{6}\.txt)\. Look for it in Chrome's downloads\. Nothing was sent anywhere\.$/;
export const FAILED = 'No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere.';

export const captureOf = (page: Page): Locator => page.getByRole('button', { name: 'Capture', exact: true });

export const test = base.extend<{ helper: Loaded; live: Page }>({
  helper: async ({}, use) => {
    const helper = await loaded();
    await use(helper);
    await helper.close();
  },
  /** A tab at the live screen, with the button there. */
  live: async ({ helper }, use) => {
    const page = await helper.context.newPage();
    await page.goto(addresses.live);
    await expect(captureOf(page)).toBeVisible();
    await use(page);
  },
});

/** Has the making throw in the script's own world, until `mend`. */
export async function breakMaking(helper: Loaded, page: Page): Promise<{ mend: () => Promise<unknown> }> {
  await helper.inScript(page, 'globalThis.takenBlob = Blob; globalThis.Blob = undefined;');
  return { mend: () => helper.inScript(page, 'globalThis.Blob = globalThis.takenBlob;') };
}
