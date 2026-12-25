// Acceptance line 3: the live screen is a page worth saving a copy of.
import { expect } from '@playwright/test';
import { addresses, attach, planted, standard } from '../../fakes/whatnot/index';
import { asksOf, JOINED, partOf, test } from './with-fake';

test.describe("3. the five parts, at the show's start", () => {
  test.beforeEach(async ({ page, fake }) => {
    await page.goto(addresses.live);
    expect(fake.refused()).toEqual([]);
  });

  test('the head has the title, the seller and how many are watching', async ({ page }) => {
    const head = partOf(page, 'head');
    await expect(head.getByRole('heading')).toHaveText(standard.title);
    await expect(head.getByText(standard.seller, { exact: true })).toBeVisible();
    // The show's own number, and one more for the join at its start.
    await expect(head.getByText(String(standard.watching + 1), { exact: true })).toBeVisible();
  });

  test('the chat has a message, a join and a notice, oldest first', async ({ page }) => {
    const lines = partOf(page, 'chat').getByRole('log').locator('> *');
    await expect(lines).toHaveCount(3);
    await expect(lines.nth(0).getByText('tidewater_lee', { exact: true })).toBeVisible();
    await expect(lines.nth(0).getByText('good evening from the north coast', { exact: true })).toBeVisible();
    await expect(lines.nth(1).getByText('brass_lantern', { exact: true })).toBeVisible();
    await expect(lines.nth(1).getByText(JOINED, { exact: true })).toBeVisible();
    await expect(lines.nth(2)).toHaveText('Parcels from one evening travel together');
  });

  test("the chat's box takes typing, and Enter does nothing", async ({ page }) => {
    const chat = partOf(page, 'chat');
    const box = chat.getByRole('textbox');
    const asks = asksOf(page);
    await box.click();
    await page.keyboard.type('hello all');
    await page.keyboard.press('Enter');
    await expect(box).toHaveValue('hello all');
    await expect(chat.getByRole('log').locator('> *')).toHaveCount(3);
    expect(asks).toEqual([]);
  });

  test('nothing is on sale', async ({ page }) => {
    await expect(partOf(page, 'auction').getByRole('status')).toHaveText('Nothing is on sale');
  });

  test('the products wait, in order', async ({ page }) => {
    await expect(partOf(page, 'lineup').getByRole('listitem')).toHaveText([...standard.lineup]);
  });
});

test.describe('3. the picture plays', () => {
  const sizes = [
    { told: 'as it is', options: {}, width: 1080, height: 1920 },
    { told: '1080', options: { picture: 1080 }, width: 1080, height: 1920 },
    { told: '720', options: { picture: 720 }, width: 720, height: 1280 },
  ] as const;
  for (const { told, options, width, height } of sizes) {
    test(`at ${String(width)} by ${String(height)}, told ${told}`, async ({ page, context }) => {
      await attach(context, options);
      await page.goto(addresses.live);
      const video = page.locator('video');
      const now = () => video.evaluate((element: HTMLVideoElement) => element.currentTime);
      await expect.poll(now).toBeGreaterThan(0);
      const then = await now();
      await expect.poll(now).toBeGreaterThan(then);
      expect(await video.evaluate((element: HTMLVideoElement) => ({ paused: element.paused, ended: element.ended, width: element.videoWidth, height: element.videoHeight }))).toEqual({
        paused: false,
        ended: false,
        width,
        height,
      });
    });
  }

  test('it is there to see: the picture is not blank', async ({ page, fake }) => {
    await page.goto(addresses.live);
    expect(fake.refused()).toEqual([]);
    const colours = () =>
      page.locator('video').evaluate((video: HTMLVideoElement) => {
        const canvas = document.createElement('canvas');
        canvas.width = 9;
        canvas.height = 16;
        const brush = canvas.getContext('2d');
        brush?.drawImage(video, 0, 0, 9, 16);
        const dots = brush?.getImageData(0, 0, 9, 16).data ?? [];
        return new Set(Array.from({ length: 9 * 16 }, (_, at) => dots.slice(at * 4, at * 4 + 3).join())).size;
      });
    await expect.poll(colours).toBeGreaterThan(3);
  });
});

test.describe('3. what a saved copy must not keep is there', () => {
  test.beforeEach(async ({ page, fake }) => {
    await page.goto(addresses.live);
    await expect(partOf(page, 'chat')).toBeVisible();
    expect(fake.refused()).toEqual([]);
  });

  const things = {
    'a script in the page': 'script:not([src])',
    'a script in a file': 'script[src^="https://www.whatnot.com/"]',
    'a link to the host': 'a[href^="https://www.whatnot.com/"]',
    'a link to another host': 'a[href^="https://"]:not([href*="whatnot.com"])',
    "a picture's address": 'img[src^="https://www.whatnot.com/"]',
    'an id': 'main [id]:not([id=""])',
    "a viewer's id in an attribute": 'main [data-viewer-id]:not([data-viewer-id=""])',
    "a product's id in an attribute": 'main [data-product-id]:not([data-product-id=""])',
  };
  for (const [thing, selector] of Object.entries(things)) {
    test(thing, async ({ page }) => {
      expect(await page.locator(selector).count()).toBeGreaterThan(0);
    });
  }

  for (const [kind, value] of Object.entries(planted)) {
    test(`what looks like the ${kind}, once as words and once in an attribute`, async ({ page }) => {
      const found = await page.evaluate((sought) => {
        const all = [...document.querySelectorAll('main *')];
        return {
          words: all.flatMap((element) => [...element.childNodes]).filter((node) => node instanceof Text && node.data === sought).length,
          attributes: all.flatMap((element) => [...element.attributes]).filter((attribute) => attribute.value === sought).length,
        };
      }, value);
      expect(found).toEqual({ words: 1, attributes: 1 });
    });
  }
});
