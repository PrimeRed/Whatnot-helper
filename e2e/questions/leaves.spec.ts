// Acceptance line 8 of docs/modules/questions.md on the built helper:
// the list goes and comes with the live screen. No line of chat is
// looked at here.
import { expect, type Page, test as base } from '@playwright/test';
import { addresses, nowhere } from '../../fakes/whatnot/index';
import { helperScreen } from '../screen/hands';
import { loaded, type Loaded } from '../shell/loaded';

const test = base.extend<{ helper: Loaded }>({
  proxy: nowhere,
  helper: async ({}, use) => {
    const helper = await loaded();
    await use(helper);
    await helper.close();
  },
});

const heads = (page: Page) => page.getByText('Questions', { exact: true });

test("8. after a move nothing of the list's is in the page, and back there is one head", async ({ helper }) => {
  const page = await helper.context.newPage();
  await page.setViewportSize({ width: 1920, height: 950 });
  await page.goto(addresses.live);
  await expect(helperScreen(page)).toBeVisible();
  await expect(heads(page)).toHaveCount(1);
  // By a script: a mouse would press what the helper has over the link.
  const follow = () => page.getByRole('banner').getByRole('link').evaluate((link: HTMLElement) => {
    link.click();
  });
  await follow();
  await expect(page).toHaveURL(addresses.elsewhere);
  await expect(heads(page)).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Open questions', includeHidden: true })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('*')].filter(({ shadowRoot }) => shadowRoot !== null).length)).toBe(0);
  await follow();
  await expect(page).toHaveURL(addresses.live);
  await expect(helperScreen(page)).toBeVisible();
  await expect(heads(page)).toHaveCount(1);
});
