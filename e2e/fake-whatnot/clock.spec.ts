// Acceptance line 5: the same show every time, moved by the test's
// clock alone.
import { expect, type Page } from '@playwright/test';
import { addresses, standard } from '../../fakes/whatnot/index';
import { lineOf, linesOf, openLive, partOf, readBody, saleOf, test, watchingOf } from './with-fake';

const end = 120_000;
/** Times in the show: at its happenings, between them, and at both ends of each sale. */
const times = [0, 1, 19_999, 20_000, 33_333, 40_000, 49_999, 50_000, 54_999, 55_000, 70_000, 85_000, 90_000, end];
const link = (page: Page) => page.getByRole('banner').getByRole('link');

test.describe("5. the show moves by the test's clock alone", () => {
  test('with no `to`, the page is the show at its start', async ({ page, fake }) => {
    await openLive(page);
    expect(fake.tab(page).now()).toBe(0);
    const before = await readBody(page);
    await fake.tab(page).to(0);
    expect(await readBody(page)).toEqual(before);
    expect(await linesOf(page)).toEqual(standard.happenings.filter(({ at }) => at === 0).map(lineOf));
  });

  test('after `to`, all that happened up to and at that time is on the page, in order', async ({ page, fake }) => {
    await openLive(page);
    const tab = fake.tab(page);
    for (const at of [...new Set(standard.happenings.map((happening) => happening.at))]) {
      await tab.to(at);
      expect(tab.now()).toBe(at);
      const happened = standard.happenings.filter((happening) => happening.at <= at);
      const lines = await linesOf(page);
      const spoken = happened.map(lineOf).filter((line) => line.length > 0);
      // What the show does not hold is a sale's own notice, of one winner.
      const known = new Set(standard.happenings.map((happening) => lineOf(happening).join('\n')));
      const others = lines.filter((line) => !known.has(line.join('\n')));
      expect(lines.filter((line) => !others.includes(line))).toEqual(spoken);
      expect(others).toHaveLength(at >= 50_000 ? 1 : 0);
      expect(await watchingOf(page)).toBe(standard.watching + happened.filter(({ kind }) => kind === 'join').length);
    }
    expect(tab.now()).toBe(end);
  });

  test('one step and many show the same page, element for element', async ({ page, context, fake }) => {
    await openLive(page);
    const other = await context.newPage();
    let second = 0;
    for (const at of times) {
      for (; second * 1000 < at; second += 1) await fake.tab(page).to(second * 1000);
      await fake.tab(page).to(at);
      const single = await context.newPage();
      await openLive(single);
      await fake.tab(single).to(at);
      expect(await readBody(page)).toEqual(await readBody(single));
      await single.close();
    }
    // And a tab that was told before it opened, in one step.
    await fake.tab(other).to(end);
    await openLive(other);
    expect(await readBody(other)).toEqual(await readBody(page));
  });

  test('what the show leaves alone stays: the lines there, what is typed, the picture', async ({ page, fake }) => {
    await openLive(page);
    await page.getByLabel('Say something').fill('half a line');
    const before = await page.evaluateHandle(() => [...document.querySelectorAll('main, main > *, [role="log"], [role="log"] > *, video, li:nth-child(n + 2)')]);
    const count = await before.evaluate((elements) => elements.length);
    await page.evaluate(() => {
      const foreign = document.createElement('i');
      foreign.textContent = 'of a helper';
      document.querySelector('[role="status"]')?.append(foreign);
    });
    for (const at of times) await fake.tab(page).to(at);
    expect(count).toBeGreaterThan(10);
    expect(await before.evaluate((elements) => elements.filter((element) => element.isConnected).length)).toBe(count);
    await expect(page.getByLabel('Say something')).toHaveValue('half a line');
    expect(await page.locator('video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(false);
    await expect(partOf(page, 'auction').getByText('of a helper')).toHaveCount(1);
  });

  test('through a whole show the page calls for no timer, no frame and no time', async ({ page, fake }) => {
    await page.addInitScript(() => {
      const calls: string[] = [];
      const counted = (home: object, name: string) => {
        const real = Reflect.get(home, name) as (...given: unknown[]) => unknown;
        Reflect.set(
          home,
          name,
          new Proxy(real, {
            apply: (target, self, given) => {
              calls.push(name);
              return Reflect.apply(target, self, given);
            },
            construct: (target, given) => {
              calls.push(`new ${name}`);
              return Reflect.construct(target, given) as object;
            },
          }),
        );
      };
      for (const name of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback', 'Date']) counted(window, name);
      counted(Date, 'now');
      counted(Performance.prototype, 'now');
      counted(HTMLVideoElement.prototype, 'requestVideoFrameCallback');
      Reflect.set(window, 'calls', calls);
    });
    const calls = () => page.evaluate(() => Reflect.get(window, 'calls') as string[]);
    await openLive(page);
    for (const at of times) await fake.tab(page).to(at);
    await link(page).click();
    await link(page).click();
    await expect(partOf(page, 'chat')).toBeVisible();
    expect(await calls()).toEqual([]);
    // The count does count.
    await page.evaluate(() => {
      setTimeout(() => undefined, 0);
      requestAnimationFrame(() => undefined);
      return [Date.now(), performance.now(), new Date().getTime()];
    });
    expect(await calls()).toEqual(['setTimeout', 'requestAnimationFrame', 'now', 'now', 'new Date']);
  });

  for (const [what, to] of Object.entries({ 'back in time': 39_999, 'to no time': Number.NaN, 'to no end': Number.POSITIVE_INFINITY })) {
    test(`a \`to\` ${what} throws and changes nothing`, async ({ page, fake }) => {
      await openLive(page);
      const tab = fake.tab(page);
      await tab.to(40_000);
      const before = await readBody(page);
      await expect(tab.to(to)).rejects.toThrow(/forward/);
      expect(tab.now()).toBe(40_000);
      expect(await readBody(page)).toEqual(before);
      await page.reload();
      expect(await readBody(page)).toEqual(before);
    });
  }

  test('a reload shows the page as it was, and so does a move away and back', async ({ page, fake }) => {
    await openLive(page);
    await fake.tab(page).to(40_000);
    const before = await readBody(page);
    expect(await saleOf(page)).toContain('10');
    await page.reload();
    expect(await readBody(page)).toEqual(before);
    expect(fake.tab(page).now()).toBe(40_000);
    await link(page).click();
    await expect(page).toHaveURL(addresses.elsewhere);
    await link(page).click();
    await expect(page).toHaveURL(addresses.live);
    expect(await readBody(page)).toEqual(before);
  });

  test('a `to` before the tab opens, or on the other screen, shows when the live screen is drawn', async ({ page, context, fake }) => {
    const plain = await context.newPage();
    await openLive(plain);
    await fake.tab(plain).to(30_000);
    const at30 = await readBody(plain);
    await fake.tab(plain).to(52_000);
    const at52 = await readBody(plain);

    await fake.tab(page).to(30_000);
    expect(fake.tab(page).now()).toBe(30_000);
    await openLive(page);
    expect(await readBody(page)).toEqual(at30);

    await link(page).click();
    await expect(page).toHaveURL(addresses.elsewhere);
    const other = await readBody(page);
    await fake.tab(page).to(52_000);
    expect(await readBody(page)).toEqual(other);
    await link(page).click();
    await expect(page).toHaveURL(addresses.live);
    expect(await readBody(page)).toEqual(at52);
  });
});
