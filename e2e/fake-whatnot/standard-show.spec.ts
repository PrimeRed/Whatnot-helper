// Acceptance line 6: the standard show, by the times of its table.
import { expect } from '@playwright/test';
import { standard, type Happening } from '../../fakes/whatnot/index';
import { lineOf, linesOf, openLive, partOf, saleOf, test, textsIn, waitingOf, watchingOf } from './with-fake';

type Of<Kind extends Happening['kind']> = Extract<Happening, { kind: Kind }>;
const of = <Kind extends Happening['kind']>(kind: Kind) => standard.happenings.filter((happening): happening is Of<Kind> => happening.kind === kind);
const says = of('say');
const joins = of('join');
const bids = of('bid');
const [first = '', second = '', third = ''] = standard.lineup;
/** The ten who join at one same time. */
const crowd = joins.filter(({ at }) => joins.filter((join) => join.at === at).length === 10);
const markup = says.filter(({ text }) => text.includes('<'));

/** The first sale's second row, at a time in it. */
function bidAt(at: number): string {
  const top = bids.filter((bid) => bid.at <= at).at(-1);
  return top ? `Top bid $${String(top.amount)} by ${top.who}` : 'Opening bid $1';
}

test.describe('6. the standard show, as data', () => {
  test('its two minutes hold what the table says', () => {
    expect(standard.lineup).toHaveLength(3);
    expect(standard.happenings.filter(({ at }) => at === 0).map(({ kind }) => kind)).toEqual(['say', 'join', 'notice']);
    expect(standard.happenings.at(-1)?.at).toBe(120_000);
    expect(joins.length).toBeGreaterThanOrEqual(20);
    expect(crowd).toHaveLength(10);
    expect(says.length).toBeGreaterThanOrEqual(12);
    expect(new Set(says.map(({ who }) => who)).size).toBeGreaterThanOrEqual(4);
    expect(says.filter(({ text }) => text === 'joined')).toHaveLength(1);
    expect(markup).toHaveLength(1);
    expect(of('start').map(({ at, item, from, seconds }) => [at, item, from, seconds])).toEqual([
      [20_000, first, 1, 30],
      [70_000, second, expect.any(Number), 15],
    ]);
    expect(bids).toHaveLength(3);
    expect(new Set(bids.map(({ who }) => who)).size).toBe(2);
  });

  test('three messages ask and are marked: one ends in the mark, one has it in mid-line, one has none', () => {
    const asking = says.filter(({ asks }) => asks).map(({ text }) => text);
    expect(asking).toHaveLength(3);
    expect(asking.filter((text) => text.endsWith('?'))).toHaveLength(1);
    expect(asking.filter((text) => /\?./.test(text))).toHaveLength(1);
    expect(asking.filter((text) => !text.includes('?'))).toHaveLength(1);
    expect(says.filter(({ text }) => text.includes('?')).every(({ asks }) => asks)).toBe(true);
  });

  // The show's words are sought in saved copies, where one that is part
  // of a word a copy holds by itself would always be found.
  test('no word of it is part of a word that a saved copy holds', () => {
    const own = 'attributes button checkbox childNodes hidden input label localName Money Number placeholder section Text Time unknown video';
    const words = [standard.title, standard.seller, ...standard.lineup, ...standard.happenings.flatMap(lineOf)];
    expect(words.filter((word) => own.toLowerCase().includes(word.toLowerCase()))).toEqual([]);
  });
});

test.describe('6. the standard show, on the page', () => {
  test('0:00: three products wait, nothing is on sale, three lines are there', async ({ page, fake }) => {
    await openLive(page);
    expect(fake.tab(page).now()).toBe(0);
    expect(await waitingOf(page)).toEqual([first, second, third]);
    expect(await saleOf(page)).toBe('Nothing is on sale');
    expect(await linesOf(page)).toHaveLength(3);
  });

  test('its messages and joins all show, and each join is one more watching', async ({ page, fake }) => {
    await openLive(page);
    const tab = fake.tab(page);
    const at = crowd[0]?.at ?? 0;
    await tab.to(at - 1);
    const before = await watchingOf(page);
    expect(before).toBe(standard.watching + joins.filter((join) => join.at < at).length);
    await tab.to(at);
    expect(await watchingOf(page)).toBe(before + 10);
    await tab.to(120_000);
    expect(await watchingOf(page)).toBe(standard.watching + joins.length);
    const lines = await linesOf(page);
    for (const happening of [...says, ...joins]) expect(lines).toContainEqual(lineOf(happening));
  });

  test('the line of markup shows as its own characters and adds no element', async ({ page, fake }) => {
    await openLive(page);
    const [line] = markup;
    await fake.tab(page).to((line?.at ?? 0) - 1);
    const count = () => page.evaluate(() => document.querySelectorAll('img, script, b, iframe').length);
    const before = await count();
    await fake.tab(page).to(120_000);
    const shown = partOf(page, 'chat').getByText(line?.text ?? '', { exact: true });
    await expect(shown).toHaveCount(1);
    expect(await shown.evaluate((element) => element.children.length)).toBe(0);
    expect(await count()).toBe(before);
    expect(await page.evaluate(() => 'ranFromChat' in window)).toBe(false);
  });

  test('0:20 to 0:55: the first counts down, takes three bids and sells', async ({ page, fake }) => {
    await openLive(page);
    const tab = fake.tab(page);
    await tab.to(19_999);
    expect(await saleOf(page)).toBe('Nothing is on sale');
    for (let second = 20; second < 50; second += 1) {
      await tab.to(second * 1000);
      expect(await saleOf(page)).toBe(`${first} | ${bidAt(second * 1000)} | Time left ${String(50 - second)}`);
    }
    await tab.to(49_999);
    expect(await saleOf(page)).toMatch(/Time left 1$/);
    expect(await waitingOf(page)).toEqual([first, second, third]);

    const last = bids.at(-1);
    const [who, amount] = [last?.who ?? '', `$${String(last?.amount)}`];
    for (const at of [50_000, 54_999]) {
      await tab.to(at);
      expect(await saleOf(page)).toBe(`${first} | Sold to ${who} for ${amount}`);
      expect((await linesOf(page)).filter((line) => line.length === 1 && line[0]?.includes(who))).toEqual([[`${who} won ${first} for ${amount}`]]);
      expect(await waitingOf(page)).toEqual([second, third]);
    }
    await tab.to(55_000);
    expect(await saleOf(page)).toBe('Nothing is on sale');
  });

  test('1:10 to 1:30: the second gets no bid, ends unsold and still waits', async ({ page, fake }) => {
    await openLive(page);
    const tab = fake.tab(page);
    const from = String(of('start').at(-1)?.from);
    await tab.to(70_000);
    expect(await saleOf(page)).toBe(`${second} | Opening bid $${from} | Time left 15`);
    await tab.to(84_000);
    expect(await saleOf(page)).toBe(`${second} | Opening bid $${from} | Time left 1`);
    const before = await linesOf(page);
    await tab.to(85_000);
    expect(await saleOf(page)).toBe(`${second} | Not sold`);
    expect(await waitingOf(page)).toEqual([second, third]);
    // No notice tells of it.
    const spoken = standard.happenings.filter(({ at }) => at > 84_000 && at <= 85_000).map(lineOf);
    expect(await linesOf(page)).toEqual([...before, ...spoken]);
    await tab.to(90_000);
    expect(await saleOf(page)).toBe('Nothing is on sale');
    await tab.to(120_000);
    expect(await waitingOf(page)).toEqual([second, third]);
  });

  test('`standard` holds every name and word that the page shows of the show', async ({ page, fake }) => {
    await openLive(page);
    const held = [standard.title, standard.seller, ...standard.lineup, ...standard.happenings.flatMap((happening) => [...lineOf(happening), 'who' in happening ? happening.who : ''])];
    // The page's own words. A number is told by its digits.
    const own = /^\s*(?:|watching|joined 👋|Chat|Say something|Auction|Line-up|Nothing is on sale|Opening bid|Top bid|by|for|Time left|Sold to|Not sold|\$?\d+)\s*$/;
    const found: string[] = [];
    for (const at of [0, 30_000, 45_000, 50_000, 72_000, 85_000, 120_000]) {
      await fake.tab(page).to(at);
      for (const part of ['head', 'chat', 'auction', 'lineup'] as const) {
        found.push(...(await textsIn(partOf(page, part))).map(({ words }) => words));
      }
    }
    // The winner's notice is put together of the show's own words.
    const last = bids.at(-1);
    expect([...new Set(found.filter((words) => !held.includes(words) && !own.test(words)))]).toEqual([`${last?.who ?? ''} won ${first} for $${String(last?.amount)}`]);
  });
});
