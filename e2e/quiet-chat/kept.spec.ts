// Acceptance lines 2 and 8 of docs/modules/quiet-chat.md on the built
// helper: the switch is remembered, and goes and comes with the live
// screen. No line of chat is looked at here.
import { expect, type Page, test as base } from '@playwright/test';
import { addresses, nowhere } from '../../fakes/whatnot/index';
import { helperScreen } from '../screen/hands';
import { loaded, type Loaded } from '../shell/loaded';
import { theJoins } from './with-quiet-chat';

const test = base.extend<{ helper: Loaded }>({
  proxy: nowhere,
  helper: async ({}, use) => {
    const helper = await loaded();
    await use(helper);
    await helper.close();
  },
});

async function openLive({ context }: Loaded): Promise<Page> {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1920, height: 950 });
  await page.goto(addresses.live);
  await expect(helperScreen(page)).toBeVisible();
  return page;
}
const keptIn = (helper: Loaded) => helper.inBackground("chrome.storage.local.get('item:quiet-chat.look').then((all) => all['item:quiet-chat.look']?.value ?? null)");

test('2. the switch is as it was left after a reload, and after a restart', async ({ helper }) => {
  const page = await openLive(helper);
  await expect(theJoins(page)).not.toBeChecked();
  await theJoins(page).click();
  await expect(theJoins(page)).toBeChecked();
  await expect.poll(() => keptIn(helper)).toEqual({ joins: true });
  await page.reload();
  await expect(helperScreen(page)).toBeVisible();
  await expect(theJoins(page)).toBeChecked();
  const next = await helper.again();
  const again = await openLive(next);
  await expect(theJoins(again)).toBeChecked();
  await theJoins(again).click();
  await expect.poll(() => keptIn(next)).toEqual({ joins: false });
  await again.reload();
  await expect(helperScreen(again)).toBeVisible();
  await expect(theJoins(again)).not.toBeChecked();
  await next.close();
});

test("8. after a move nothing of the chat's is in the page, and back there is one switch", async ({ helper }) => {
  const page = await openLive(helper);
  await expect(theJoins(page)).toHaveCount(1);
  // By a script: a mouse would press what the helper has over the link.
  const follow = () => page.getByRole('banner').getByRole('link').evaluate((link: HTMLElement) => {
    link.click();
  });
  await follow();
  await expect(page).toHaveURL(addresses.elsewhere);
  await expect(page.getByRole('switch', { includeHidden: true })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('*')].filter(({ shadowRoot }) => shadowRoot !== null).length)).toBe(0);
  await follow();
  await expect(page).toHaveURL(addresses.live);
  await expect(helperScreen(page)).toBeVisible();
  await expect(theJoins(page)).toHaveCount(1);
  await expect(page.getByRole('switch', { includeHidden: true })).toHaveCount(1);
});
