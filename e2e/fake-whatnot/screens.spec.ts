// Acceptance line 2: the live screen and another, and the moves between
// them without a reload.
import { expect, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { asksOf, parts, partOf, test } from './with-fake';

async function showsLive(page: Page): Promise<void> {
  await expect(page).toHaveURL(addresses.live);
  for (const part of parts) await expect(partOf(page, part)).toBeVisible();
}

async function showsOther(page: Page, address: string = addresses.elsewhere): Promise<void> {
  await expect(page).toHaveURL(address);
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  for (const part of parts) await expect(partOf(page, part)).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);
}

const partsIn = (page: Page) => page.getByRole('main').getByRole('region');
const link = (page: Page) => page.getByRole('banner').getByRole('link');

test.describe('2. two screens', () => {
  test.beforeEach(({ fake }) => {
    expect(fake.refused()).toEqual([]);
  });

  test('the live address draws the five parts', async ({ page }) => {
    await page.goto(addresses.live);
    await showsLive(page);
    await expect(partsIn(page)).toHaveCount(parts.length);
  });

  for (const address of [addresses.elsewhere, 'https://www.whatnot.com/', `${addresses.live}/more`, `${addresses.live}?tab=2`]) {
    test(`${address} draws none of them`, async ({ page }) => {
      await page.goto(address);
      await showsOther(page, address);
      await expect(partsIn(page)).toHaveCount(0);
    });
  }

  test('the link, Back and Forward move both ways, and the fake is asked for nothing', async ({ page }) => {
    await page.goto(addresses.live);
    await showsLive(page);
    const asks = asksOf(page);
    await link(page).click();
    await showsOther(page);
    await link(page).click();
    await showsLive(page);
    await page.goBack();
    await showsOther(page);
    await page.goBack();
    await showsLive(page);
    await page.goForward();
    await showsOther(page);
    await page.goForward();
    await showsLive(page);
    expect(asks).toEqual([]);
  });

  test('the parts on the way back are other elements', async ({ page }) => {
    await page.goto(addresses.live);
    await showsLive(page);
    const before = await page.evaluateHandle(() => [...document.querySelectorAll('main > *')]);
    expect(await page.evaluate((elements) => elements.filter((element) => element.isConnected).length, before)).toBeGreaterThanOrEqual(parts.length);
    await link(page).click();
    await showsOther(page);
    await link(page).click();
    await showsLive(page);
    expect(await page.evaluate((elements) => elements.filter((element) => element.isConnected).length, before)).toBe(0);
  });

  test('a move to a place in the same page draws nothing anew', async ({ page }) => {
    await page.goto(addresses.live);
    await showsLive(page);
    const before = await page.evaluateHandle(() => [...document.querySelectorAll('main > *')]);
    await page.evaluate(() => {
      location.hash = 'chat';
    });
    await expect(page).toHaveURL(`${addresses.live}#chat`);
    expect(await page.evaluate((elements) => elements.every((element) => element.isConnected), before)).toBe(true);
  });

  test("a reload draws its address's screen", async ({ page }) => {
    await page.goto(addresses.live);
    await link(page).click();
    await showsOther(page);
    await page.reload();
    await showsOther(page);
    await link(page).click();
    await showsLive(page);
    await page.reload();
    await showsLive(page);
    await expect(partsIn(page)).toHaveCount(parts.length);
  });
});
