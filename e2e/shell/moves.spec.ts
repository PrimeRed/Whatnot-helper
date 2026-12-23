// Acceptance line 4: when Whatnot's page moves between its own screens
// without a reload, the helper starts and stops with the live screen.
import { expect, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import type { Loaded } from './loaded';
import { follow, MARK, openAt, test } from './with-helper';

/** The page at the other screen, and what the steps of a test share. */
async function atOther(helper: Loaded) {
  const page = await openAt(helper, addresses.elsewhere);
  await expect(helper.mark(page)).not.toHaveAttribute(MARK);
  const pages: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) pages.push(request.url());
  });
  return {
    page,
    /** Each page that the tab asked for since it was opened. */
    pages,
    /** Takes a step that leads to the live screen. */
    on: async (step: (page: Page) => Promise<unknown>) => {
      await step(page);
      await expect(page).toHaveURL(addresses.live);
      await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
    },
    /** Takes a step that leads away from it. */
    off: async (step: (page: Page) => Promise<unknown>) => {
      await step(page);
      await expect(page).toHaveURL(addresses.elsewhere);
      await expect(helper.mark(page)).not.toHaveAttribute(MARK);
    },
  };
}
const back = (page: Page) => page.goBack();
const forward = (page: Page) => page.goForward();

test.describe('4. it starts and stops with the live screen, without a reload', () => {
  test('by the link', async ({ helper }) => {
    const { on, off, pages } = await atOther(helper);
    await on(follow);
    await off(follow);
    await on(follow);
    expect(pages).toEqual([]);
  });

  test('by Back', async ({ helper }) => {
    const { on, off, pages } = await atOther(helper);
    await on(follow);
    await off(follow);
    await on(back);
    await off(back);
    expect(pages).toEqual([]);
  });

  test('by Forward', async ({ helper }) => {
    const { on, off, pages } = await atOther(helper);
    await on(follow);
    await off(follow);
    await on(back);
    await off(back);
    await on(forward);
    await off(forward);
    expect(pages).toEqual([]);
  });
});
