// Acceptance line 7: a test can give a show of its own.
import { expect, test as bare } from '@playwright/test';
import { attach, nowhere, type Happening, type Show } from '../../fakes/whatnot/index';
import { JOINED, linesOf, openLive, saleOf, waitingOf, watchingOf } from './with-fake';

const show = (...happenings: Happening[]): Show => ({ title: 'A test of its own', seller: 'made_up_seller', watching: 7, lineup: ['Brenlow Pocket 50', 'Castwick Dress 34'], happenings });
const start = (at: number, item = 'Brenlow Pocket 50'): Happening => ({ at, kind: 'start', item, from: 10, seconds: 20 });
const bid = (at: number, amount: number, who = 'wren_ashdown'): Happening => ({ at, kind: 'bid', who, amount });

bare.use({ proxy: nowhere });

bare.describe('7. a show of its own', () => {
  bare('its start shows, and its happenings play', async ({ page, context }) => {
    const fake = await attach(context, { show: show({ at: 0, kind: 'join', who: 'plover_grey' }, start(1000), bid(2000, 10), { at: 3000, kind: 'say', who: 'plover_grey', text: 'well bid' }) });
    await openLive(page);
    await expect(page.getByRole('region', { name: 'A test of its own' }).getByText('made_up_seller', { exact: true })).toBeVisible();
    expect(await watchingOf(page)).toBe(8);
    expect(await waitingOf(page)).toEqual(['Brenlow Pocket 50', 'Castwick Dress 34']);
    expect(await linesOf(page)).toEqual([['plover_grey', JOINED]]);
    await fake.tab(page).to(3000);
    expect(await linesOf(page)).toEqual([
      ['plover_grey', JOINED],
      ['plover_grey', 'well bid'],
    ]);
    // A first bid of the opening bid itself is no lower than it.
    expect(await saleOf(page)).toBe('Brenlow Pocket 50 | Top bid $10 by wren_ashdown | Time left 18');
  });

  bare('a show with nothing in it is its start for good', async ({ page, context }) => {
    const fake = await attach(context, { show: show() });
    await openLive(page);
    await fake.tab(page).to(60_000);
    expect(await linesOf(page)).toEqual([]);
    expect(await saleOf(page)).toBe('Nothing is on sale');
    expect(await watchingOf(page)).toBe(7);
  });

  bare("500 lines at one same time are all there, in the list's order, after one `to`", async ({ page, context }) => {
    const said = Array.from({ length: 500 }, (_, at) => ({ at: 5000, kind: 'say', who: `viewer_${String(at % 9)}`, text: `line number ${String(at)}` }) as const);
    const fake = await attach(context, { show: show(...said) });
    await openLive(page);
    expect(await linesOf(page)).toEqual([]);
    await fake.tab(page).to(5000);
    expect(await linesOf(page)).toEqual(said.map(({ who, text }) => [who, text]));
  });

  const impossible: Record<string, { happenings: Happening[]; named: RegExp }> = {
    'times out of order': { happenings: [{ at: 2000, kind: 'join', who: 'a_first' }, { at: 1000, kind: 'join', who: 'b_second' }], named: /happening 2.*join.*1000.*order/ },
    'a time before the start': { happenings: [{ at: -1, kind: 'join', who: 'a_first' }], named: /happening 1.*join.*-1.*order/ },
    'an item that was never in the line-up': { happenings: [start(0, 'No Such 40')], named: /happening 1.*start.*No Such 40.*wait/ },
    'an item that is sold': { happenings: [start(0), bid(1000, 10), start(40_000)], named: /happening 3.*start.*40000.*wait/ },
    'a start while an auction runs': { happenings: [start(0), start(19_999, 'Castwick Dress 34')], named: /happening 2.*start.*19999.*runs/ },
    'a bid with nothing on sale': { happenings: [bid(500, 10)], named: /happening 1.*bid.*500.*on sale/ },
    'a bid at the very time its auction ends': { happenings: [start(0), bid(1000, 10), bid(20_000, 11)], named: /happening 3.*bid.*20000.*on sale/ },
    'a bid under the opening bid': { happenings: [start(0), bid(1000, 9)], named: /happening 2.*bid.*1000.*low/ },
    'a bid no higher than the one before': { happenings: [start(0), bid(1000, 12), bid(2000, 12)], named: /happening 3.*bid.*2000.*low/ },
  };
  for (const [what, { happenings, named }] of Object.entries(impossible)) {
    bare(`refused, with the happening named: ${what}`, async ({ context }) => {
      await expect(attach(context, { show: show(...happenings) })).rejects.toThrow(named);
      // Nothing was attached: a show that can happen still may be.
      expect((await attach(context, { show: show() })).refused()).toEqual([]);
    });
  }

  bare("a start at the time an auction ends is taken, and the winner's notice stands above that time's lines", async ({ page, context }) => {
    const fake = await attach(context, {
      show: show(start(0), bid(1000, 10), { at: 20_000, kind: 'say', who: 'plover_grey', text: 'what a finish' }, start(20_000, 'Castwick Dress 34')),
    });
    await openLive(page);
    await fake.tab(page).to(20_000);
    expect(await linesOf(page)).toEqual([['wren_ashdown won Brenlow Pocket 50 for $10'], ['plover_grey', 'what a finish']]);
    expect(await saleOf(page)).toBe('Castwick Dress 34 | Opening bid $10 | Time left 20');
    expect(await waitingOf(page)).toEqual(['Castwick Dress 34']);
  });

  bare('a start in the five seconds after an end takes its place', async ({ page, context }) => {
    const fake = await attach(context, { show: show(start(0), start(22_000)) });
    await openLive(page);
    await fake.tab(page).to(21_999);
    expect(await saleOf(page)).toBe('Brenlow Pocket 50 | Not sold');
    await fake.tab(page).to(22_000);
    expect(await saleOf(page)).toBe('Brenlow Pocket 50 | Opening bid $10 | Time left 20');
    await fake.tab(page).to(25_000);
    expect(await saleOf(page)).toBe('Brenlow Pocket 50 | Opening bid $10 | Time left 17');
  });
});
