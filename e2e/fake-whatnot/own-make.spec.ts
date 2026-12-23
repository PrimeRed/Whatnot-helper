// Acceptance line 9: the live screen drawn from a make, with the show
// played into it. The make is this module's own, and what the page then
// holds is written out by hand beside it.
import { expect, test as base, type Page } from '@playwright/test';
import { addresses, attach, nowhere, standard, type Fake, type Make } from '../../fakes/whatnot/index';
import { idle, joined, make, noticed, pageWith, partsWith, playing, readPage, remade, said, selling, sold, unsold, withPage, wordParts, type Shown } from './made-up-make';
import { waysToTell } from './with-fake';

const test = base.extend<{ fake: Fake }>({
  proxy: nowhere,
  fake: async ({ context }, use) => {
    await use(await attach(context, { make }));
  },
});

const [first = '', second = '', third = ''] = standard.lineup;
/** What is on sale and what waits, at times of the standard show's table. */
const sales = [
  { at: 0, sale: idle, waiting: [first, second, third] },
  { at: 20_000, sale: selling(first, '', 30), waiting: [first, second, third] },
  { at: 24_000, sale: selling(first, 'brass_lantern', 26), waiting: [first, second, third] },
  { at: 36_000, sale: selling(first, 'osier_finch', 14), waiting: [first, second, third] },
  { at: 49_000, sale: selling(first, 'brass_lantern', 1), waiting: [first, second, third] },
  { at: 50_000, sale: sold(first, 'brass_lantern', '$17'), waiting: [second, third] },
  { at: 55_000, sale: idle, waiting: [second, third] },
  { at: 70_000, sale: selling(second, '', 15), waiting: [second, third] },
  { at: 85_000, sale: unsold(second), waiting: [second, third] },
  { at: 90_000, sale: idle, waiting: [second, third] },
  { at: 120_000, sale: idle, waiting: [second, third] },
];
type Moment = (typeof sales)[number];
const moment = (at: number): Moment => sales.find((sale) => sale.at === at) ?? { at, sale: [], waiting: [] };

/** All that the show says at that time, as the make words it. */
function shownAt({ at, sale, waiting }: Moment): Shown {
  const spoken = standard.happenings.flatMap((happening) => {
    if (happening.kind === 'say') return [{ at: happening.at, rows: said(happening.who, happening.text) }];
    if (happening.kind === 'join') return [{ at: happening.at, rows: joined(happening.who) }];
    return happening.kind === 'notice' ? [{ at: happening.at, rows: noticed(happening.text) }] : [];
  });
  const won = { at: 50_000, rows: noticed(`brass_lantern won ${first} for $17`) };
  const lines = [...spoken.filter((line) => line.at < won.at), won, ...spoken.filter((line) => line.at >= won.at)].filter((line) => line.at <= at).map(({ rows }) => rows);
  const watching = standard.watching + standard.happenings.filter((happening) => happening.kind === 'join' && happening.at <= at).length;
  return { title: standard.title, watching, lines, sale, waiting };
}
const partsAt = (at: number) => partsWith(shownAt(moment(at)));
const pageAt = (at: number) => pageWith(partsAt(at));

const open = async (page: Page) => {
  await page.goto(addresses.live);
};
const ways = waysToTell(open);

/** Every class name and id of the page, and every pointer to an id that is not there. */
const namesOf = (page: Page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll('*')];
    const ids = all.map(({ id }) => id).filter((id) => id !== '');
    const pointed = all.flatMap((element) => ['for', 'aria-labelledby', 'aria-describedby'].map((pointer) => element.getAttribute(pointer))).filter((id) => id !== null);
    return { classes: [...new Set(all.flatMap((element) => [...element.classList]))], ids, loose: pointed.filter((id) => !ids.includes(id)) };
  });
const blank = (page: string) => page.replaceAll(/(id|for|aria-labelledby|aria-describedby)="[^"]*"/g, '$1');

test.describe('9. the page is the make, with the show in it', () => {
  test("at the show's start, and at each time of its table", async ({ page, fake }) => {
    await open(page);
    for (const { at } of sales) {
      await fake.tab(page).to(at);
      expect(await readPage(page)).toBe(pageAt(at));
    }
    expect(fake.refused()).toEqual([]);
  });

  test('told a time before it opens, it opens there', async ({ page, fake }) => {
    await fake.tab(page).to(36_000);
    await open(page);
    expect(await readPage(page)).toBe(pageAt(36_000));
  });

  test('a line of markup in it adds no element and runs nothing', async ({ page, fake }) => {
    await fake.tab(page).to(120_000);
    await open(page);
    await expect(page.getByText('nice piece')).toHaveCount(1);
    await expect(page.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => 'ranFromChat' in window)).toBe(false);
  });

  test('Back and Forward lead to the other screen and back, which is made anew', async ({ page, fake }) => {
    await page.goto(addresses.elsewhere);
    const other = await readPage(page);
    await page.getByRole('banner').getByRole('link').click();
    await expect(page).toHaveURL(addresses.live);
    expect(await readPage(page)).toBe(pageAt(0));
    const before = await page.evaluateHandle(() => [...document.querySelectorAll('body *')]);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    expect(await readPage(page)).toBe(other);
    await fake.tab(page).to(20_000);
    await page.goForward();
    await expect(page.getByRole('log')).toBeAttached();
    expect(await readPage(page)).toBe(pageAt(20_000));
    expect(await before.evaluate((elements) => elements.filter((element) => element.isConnected).length)).toBe(0);
  });

  test("what another puts into the page stays, and so does its mark on the page's root", async ({ page, fake }) => {
    await open(page);
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-of-a-helper', 'yes');
      const box = document.createElement('aside');
      box.textContent = 'of a helper';
      document.documentElement.append(box);
    });
    await fake.tab(page).to(50_000);
    await page.evaluate(() => {
      history.pushState(null, '', '/made-up-place');
      history.pushState(null, '', '/made-up-end');
    });
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('log')).toBeAttached();
    await expect(page.locator('html[data-of-a-helper="yes"] > aside')).toHaveText('of a helper');
  });
});

test.describe('9. the picture', () => {
  test("plays in the first `video` of the part, and in no other, at the test's size", async ({ page, context }) => {
    await attach(context, { make, picture: 720 });
    await open(page);
    await expect.poll(() => playing(page)).toEqual([true, false]);
    expect(await page.locator('video').first().evaluate((video: HTMLVideoElement) => [video.videoWidth, video.videoHeight])).toEqual([720, 1280]);
    expect(await page.locator('video').last().evaluate((video: HTMLVideoElement) => video.srcObject)).toBeNull();
  });

  test('plays where the part is the `video` itself', async ({ page, context }) => {
    const itself: Make = withPage((given) => ({ ...given, spots: { ...given.spots, video: { way: [1, 2, 0, 1, 1] } } }));
    const fake = await attach(context, { make: itself });
    await open(page);
    await expect.poll(() => playing(page)).toEqual([false, true]);
    await fake.tab(page).remove('video');
    await expect(page.locator('video')).toHaveCount(1);
    await fake.tab(page).restore('video');
    await expect.poll(() => playing(page)).toEqual([false, true]);
  });

  test('plays nowhere where the part has none, though there is one elsewhere', async ({ page, context }) => {
    const without: Make = withPage((given) => ({ ...given, spots: { ...given.spots, video: { way: [1, 0] } } }));
    await attach(context, { make: without });
    await open(page);
    await expect(page.locator('video')).toHaveCount(2);
    expect(await page.locator('video').evaluateAll((all) => all.map((video) => video instanceof HTMLVideoElement && video.srcObject === null && video.paused))).toEqual([true, true]);
  });
});

test.describe('9. its structure can be told to change', () => {
  for (const [way, told] of Object.entries(ways)) {
    test(`rename, told ${way}: every class name and id is another, and nothing else`, async ({ page, context, fake }) => {
      const other = await context.newPage();
      await open(other);
      const before = await namesOf(other);
      await told(page, () => fake.tab(page).rename());
      const after = await namesOf(page);
      expect(blank(await readPage(page))).toBe(blank(pageAt(0)));
      expect(before.ids).toEqual(['id-1', 'id-2', 'id-3']);
      expect(after.ids).toHaveLength(3);
      expect(after.classes).toHaveLength(before.classes.length);
      expect([...after.classes, ...after.ids].filter((name) => [...before.classes, ...before.ids].includes(name))).toEqual([]);
      expect(after.loose).toEqual([]);
      await expect(page.getByLabel('Text 9')).toHaveRole('textbox');
    });

    test(`remove, remake and restore, told ${way}: that part alone is changed`, async ({ context, fake }) => {
      for (const part of [...wordParts, 'video'] as const) {
        const page = await context.newPage();
        await told(page, () => fake.tab(page).remove(part));
        expect(await readPage(page)).toBe(pageWith({ ...partsAt(0), [part]: [] }));
        await page.close();
      }
      for (const part of wordParts) {
        const page = await context.newPage();
        await told(page, () => fake.tab(page).remake(part));
        expect(await readPage(page)).toBe(pageWith({ ...partsAt(0), [part]: remade(partsAt(0)[part]) }));
        await page.close();
        const back = await context.newPage();
        await told(back, async () => {
          await fake.tab(back).remake(part);
          await fake.tab(back).restore(part);
        });
        expect(await readPage(back)).toBe(pageAt(0));
        await back.close();
      }
    });
  }

  test('a remade part and a restored one are other elements, and hold no word that stood in a label', async ({ page, fake }) => {
    await open(page);
    const tab = fake.tab(page);
    await expect(page.getByRole('listitem', { name: 'brass_lantern' })).toHaveCount(1);
    const auction = () => page.evaluateHandle(() => [...document.querySelectorAll('main > :nth-child(3), main > :nth-child(3) *')]);
    const still = (elements: Awaited<ReturnType<typeof auction>>) => elements.evaluate((all) => [all.length > 1, all.some((element) => element.isConnected)]);
    const before = await auction();
    await tab.remake('auction');
    expect(await still(before)).toEqual([true, false]);
    const plain = await auction();
    await tab.restore('auction');
    expect(await still(plain)).toEqual([true, false]);
    await tab.remake('chat');
    expect(await page.content()).not.toContain('brass_lantern');
  });

  test('a part comes back to its place though the helper has moved the next one away', async ({ page, fake }) => {
    await open(page);
    await fake.tab(page).remove('chat');
    await page.evaluate(() => {
      const auction = document.querySelector('main > [aria-live]');
      if (auction) document.body.append(auction);
    });
    await fake.tab(page).restore('chat');
    await expect(page.locator('main > *')).toHaveCount(3);
    await expect(page.locator('main > :nth-child(2)').getByRole('log')).toBeAttached();
  });

  test('a second rename gives a third set of names, the same in two runs', async ({ page, browser, fake }) => {
    const sets = async (tab: Page, of: Fake) => {
      await open(tab);
      const found = [await namesOf(tab)];
      for (let turn = 0; turn < 2; turn += 1) {
        await of.tab(tab).rename();
        found.push(await namesOf(tab));
      }
      return found.map(({ classes, ids }) => [...classes, ...ids]);
    };
    const run = await sets(page, fake);
    expect(new Set(run.flat()).size).toBe(run.flat().length);
    const context = await browser.newContext({ proxy: nowhere });
    expect(await sets(await context.newPage(), await attach(context, { make }))).toEqual(run);
    await context.close();
  });
});

test.describe('9. the clock moves it', () => {
  test('one step and many show the same page, and a reload and a move keep it', async ({ page, context, fake }) => {
    await open(page);
    for (let at = 0; at <= 50_000; at += 1000) await fake.tab(page).to(at);
    const single = await context.newPage();
    await open(single);
    await fake.tab(single).to(50_000);
    expect(await readPage(page)).toBe(pageAt(50_000));
    expect(await single.content()).toBe(await page.content());
    await page.reload();
    expect(await single.content()).toBe(await page.content());
    await page.evaluate(() => {
      history.pushState(null, '', '/made-up-place');
      history.pushState(null, '', '/made-up-end');
    });
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('log')).toBeAttached();
    expect(await single.content()).toBe(await page.content());
    await expect(fake.tab(page).to(49_999)).rejects.toThrow(/forward/);
    expect(await readPage(page)).toBe(pageAt(50_000));
  });

  test('what the show leaves alone stays: the lines there, what is typed, the picture', async ({ page, fake }) => {
    await open(page);
    await page.getByLabel('Text 9').fill('half a line');
    const before = await page.evaluateHandle(() => [...document.querySelectorAll('html, head, title, body, main, main > *, [role="log"], [role="log"] *, input, video')]);
    const count = await before.evaluate((elements) => elements.length);
    for (const { at } of sales.filter((sale) => sale.at < 50_000)) await fake.tab(page).to(at);
    expect(count).toBeGreaterThan(15);
    expect(await before.evaluate((elements) => elements.filter((element) => element.isConnected).length)).toBe(count);
    await expect(page.getByLabel('Text 9')).toHaveValue('half a line');
    await expect.poll(() => playing(page)).toEqual([true, false]);
  });

  test('through a whole show the page calls for no timer, no frame and no time', async ({ page, fake }) => {
    await page.addInitScript(() => {
      const calls: string[] = [];
      const refuse = (home: object, name: string) => Reflect.set(home, name, () => calls.push(name));
      for (const name of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback', 'Date']) refuse(window, name);
      refuse(Performance.prototype, 'now');
      refuse(HTMLVideoElement.prototype, 'requestVideoFrameCallback');
      Reflect.set(window, 'calls', calls);
    });
    await open(page);
    for (const { at } of sales) await fake.tab(page).to(at);
    expect(await readPage(page)).toBe(pageAt(120_000));
    expect(await page.evaluate(() => Reflect.get(window, 'calls') as string[])).toEqual([]);
    await page.evaluate(() => setTimeout(() => undefined, 0));
    expect(await page.evaluate(() => Reflect.get(window, 'calls') as string[])).toEqual(['setTimeout']);
  });
});

test.describe('9. the show goes on, whatever is done to the structure', () => {
  test('in a remade part, what the show adds comes in that make', async ({ page, fake }) => {
    await open(page);
    for (const part of wordParts) await fake.tab(page).remake(part);
    for (const { at } of sales) {
      await fake.tab(page).to(at);
      const parts = partsAt(at);
      expect(await readPage(page)).toBe(pageWith({ video: parts.video, head: remade(parts.head), chat: remade(parts.chat), auction: remade(parts.auction), lineup: remade(parts.lineup) }));
    }
  });

  for (const change of ['remove', 'remake'] as const) {
    test(`a part under ${change} while the show went on shows, once restored, where the show stands`, async ({ page, fake }) => {
      await open(page);
      const tab = fake.tab(page);
      for (const part of wordParts) await tab[change](part);
      await tab.to(50_000);
      for (const part of wordParts) await tab.restore(part);
      expect(await readPage(page)).toBe(pageAt(50_000));
    });
  }

  test('a rename in mid-show loses nothing, and another tab stays as it was', async ({ page, context, fake }) => {
    const other = await context.newPage();
    await open(other);
    await open(page);
    await fake.tab(page).to(24_000);
    await fake.tab(page).rename();
    expect(blank(await readPage(page))).toBe(blank(pageAt(24_000)));
    await fake.tab(page).to(50_000);
    expect(blank(await readPage(page))).toBe(blank(pageAt(50_000)));
    expect((await namesOf(page)).loose).toEqual([]);
    expect(await readPage(other)).toBe(pageAt(0));
  });
});

test.describe('9. a make that cannot be drawn is refused, and what is wrong is named', () => {
  const spots = make.page.spots;
  const wrong: Record<string, { made: Make; named: RegExp }> = {
    'its page is no whole page': { made: withPage(() => ({ tree: { name: 'div', attrs: {}, kids: [] }, spots })), named: /html/ },
    'its page has no head': { made: withPage((page) => ({ ...page, tree: { ...page.tree, kids: page.tree.kids.slice(1) } })), named: /`head`/ },
    'a part has no spot': { made: withPage((page) => ({ ...page, spots: Object.fromEntries(Object.entries(spots).filter(([place]) => place !== 'lineup')) })), named: /lineup/ },
    'a spot leads nowhere': { made: withPage((page) => ({ ...page, spots: { ...spots, title: { way: [1, 9] } } })), named: /title/ },
    "a word's spot is an element": { made: { ...make, pieces: { ...make.pieces, say: { tree: { name: 'li', attrs: {}, kids: [] }, spots: { who: { way: [] } } } } }, named: /who.*say/ },
    "a place is inside the auction's part": { made: withPage((page) => ({ ...page, spots: { ...spots, waiting: { way: [1, 2, 2, 0] } } })), named: /waiting.*auction/ },
    'the lines are the auction itself': { made: withPage((page) => ({ ...page, spots: { ...spots, lines: { way: [1, 2, 2] } } })), named: /lines.*auction/ },
    'the box is not there': { made: withPage((page) => ({ ...page, spots: { ...spots, box: { way: [1, 2, 1, 9] } } })), named: /box/ },
    'a label is not on its element': { made: withPage((page) => ({ ...page, spots: { ...spots, title: { way: [1, 1, 0], label: 'aria-lable' } } })), named: /title/ },
    'the place of the lines is a text': { made: withPage((page) => ({ ...page, spots: { ...spots, lines: { way: [0, 0, 0] } } })), named: /lines/ },
  };
  for (const [what, { made, named }] of Object.entries(wrong)) {
    test(what, async ({ context }) => {
      await expect(attach(context, { make: made })).rejects.toThrow(named);
      // Nothing was attached: one that can be drawn still may be.
      expect((await attach(context, { make })).refused()).toEqual([]);
    });
  }
});
