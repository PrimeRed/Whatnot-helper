// Acceptance line 1: a test can open the fake at a whatnot.com address
// without the network.
import { expect, test as bare } from '@playwright/test';
import { addresses, attach, nowhere } from '../../fakes/whatnot/index';
import { parts, partOf, test } from './with-fake';

test.describe('1. opened without the network', () => {
  test('a tab gets the page, secure, at its whatnot.com address', async ({ page, fake }) => {
    await page.goto(addresses.live);
    expect(page.url()).toBe(addresses.live);
    expect(await page.evaluate(() => ({ origin: location.origin, secure: isSecureContext }))).toEqual({ origin: 'https://www.whatnot.com', secure: true });
    expect(fake.refused()).toEqual([]);
  });

  test('with its script, its style and its pictures', async ({ page, fake }) => {
    await page.goto(addresses.live);
    await expect(partOf(page, 'chat')).toBeVisible();
    await expect(page.getByRole('main')).toHaveCSS('display', 'grid');
    for (const part of parts) await expect(partOf(page, part)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const pictures = page.locator('img');
    await expect(pictures).toHaveCount(2);
    for (const picture of await pictures.all()) {
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    expect(fake.refused()).toEqual([]);
  });

  test('a tab that the page itself opens gets it too', async ({ page, fake }) => {
    await page.goto(addresses.elsewhere);
    const opened = page.waitForEvent('popup');
    await page.evaluate((address) => {
      window.open(address);
    }, addresses.live);
    const second = await opened;
    await expect(partOf(second, 'chat')).toBeVisible();
    await fake.tab(second).remove('chat');
    await expect(partOf(second, 'chat')).toHaveCount(0);
  });

  test('an ask for anything else at the host gets 404', async ({ page, fake }) => {
    await page.goto(addresses.live);
    const statuses = await page.evaluate(async (live) => {
      const inner = document.createElement('iframe');
      const loaded = new Promise((done) => {
        inner.onload = done;
      });
      inner.src = live;
      document.body.append(inner);
      await loaded;
      const answers = await Promise.all(['/no/such/thing', '/made-up/none.js', live].map((address) => fetch(address)));
      return { asked: answers.map((answer) => answer.status), inner: inner.contentDocument?.querySelectorAll('main').length };
    }, addresses.live);
    expect(statuses).toEqual({ asked: [404, 404, 404], inner: 0 });
    expect(fake.refused()).toEqual([]);
  });

  test('an ask for another host fails, and its address is kept', async ({ page, fake }) => {
    await page.goto(addresses.live);
    const other = 'https://api.elsewhere.example/v1?q=1';
    const answer = await page.evaluate((address) => fetch(address, { mode: 'no-cors' }).then(() => 'answered', () => 'failed'), other);
    expect(answer).toBe('failed');
    expect(fake.refused()).toEqual([other]);
  });

  for (const address of ['https://whatnot.com/', 'http://www.whatnot.com/', 'https://www.whatnot.com:8443/']) {
    test(`a tab that asks for ${address} fails, and the address is kept`, async ({ page, fake }) => {
      await expect(page.goto(address)).rejects.toThrow(/ERR_/);
      expect(fake.refused()).toEqual([address]);
    });
  }

  test('a route set after the fake answers in its place', async ({ page, context, fake }) => {
    await context.route('https://api.elsewhere.example/**', (route) => route.fulfill({ body: 'the far side', headers: { 'access-control-allow-origin': '*' } }));
    await page.goto(addresses.live);
    expect(await page.evaluate(() => fetch('https://api.elsewhere.example/v1').then((answer) => answer.text()))).toBe('the far side');
    expect(fake.refused()).toEqual([]);
  });

  test('a second attach to the context throws, and the first stands', async ({ page, context, fake }) => {
    await expect(attach(context)).rejects.toThrow(/attached/);
    await page.goto(addresses.live);
    for (const part of parts) await expect(partOf(page, part)).toBeVisible();
    expect(fake.refused()).toEqual([]);
  });

  test("another context's tab throws", async ({ browser, fake }) => {
    const other = await browser.newContext();
    const page = await other.newPage();
    expect(() => fake.tab(page)).toThrow(/context/);
    await other.close();
  });
});

bare.describe('1. without the fake', () => {
  bare.use({ proxy: nowhere });

  bare('the same tab opens nothing', async ({ page }) => {
    await expect(page.goto(addresses.live)).rejects.toThrow(/ERR_PROXY_CONNECTION_FAILED/);
  });
});
