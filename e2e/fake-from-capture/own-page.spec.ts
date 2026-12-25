// Acceptance line 1 of docs/modules/fake-from-capture.md: the fake
// serves a page with the structure of the owner's latest saved copy.
// What the page should hold is put together here from the make alone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test as base, type Page } from '@playwright/test';
import { addresses, attach, nowhere, standard, type Fake } from '../../fakes/whatnot/index';
import type { El, Kind, Make, Piece, Txt } from '../../src/fake-from-capture/index';

const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;

const test = base.extend<{ fake: Fake }>({
  proxy: nowhere,
  fake: async ({ context }, use) => {
    await use(await attach(context, { make }));
  },
});

type Words = Readonly<Record<string, string>>;
/** An element as it stands in the page, a text, or what the fake drew by hand for a kind that the make lacks. */
type Held = { name: string; attributes: string[]; inside: Held[] } | string;
const BY_HAND = 'drawn by hand';

/** Everything in the page, but for class names and the fake's own script and style. */
const held = (page: Page): Promise<Held> =>
  page.evaluate((byHand) => {
    const read = (node: Node): Held => {
      if (!(node instanceof Element)) return node.textContent ?? '';
      if (node.hasAttribute('data-by-hand')) return byHand;
      const own = (child: Node) => child instanceof Element && child.matches('head > script[src^="https://www.whatnot.com/"], head > link[rel="stylesheet"]');
      return {
        name: node.localName,
        attributes: [...node.attributes].filter(({ name }) => name !== 'class').map(({ name, value }) => `${name}=${value}`).sort(),
        inside: [...node.childNodes].filter((child) => !own(child)).map(read),
      };
    };
    return read(document.documentElement);
  }, BY_HAND);

const isAt = (way: readonly number[], spot?: { way: number[] }) => spot?.way.join() === way.join();

/** A piece as the page should hold it, with the show's words in it. */
function filled({ tree, spots }: Piece, words: Words, change: (made: Held, way: readonly number[]) => Held = (made) => made): Held {
  const again = (node: El | Txt, way: readonly number[]): Held => {
    const here = Object.entries(words).filter(([word]) => isAt(way, spots[word]));
    if ('text' in node) return here[0]?.[1] ?? `${node.text} ${String(node.n)}`;
    const labels = Object.fromEntries(here.map(([word, said]) => [spots[word]?.label ?? '', said]));
    const attributes = Object.entries({ ...node.attrs, ...labels }).map(([name, value]) => `${name}=${value}`).sort();
    return change({ name: node.name, attributes, inside: node.kids.map((kid, at) => again(kid, [...way, at])) }, way);
  };
  return again(tree, []);
}

const drawn = (kind: Kind, words: Words): Held => {
  const piece = make.pieces[kind];
  return piece ? filled(piece, words) : BY_HAND;
};

/** The lines of the show's start, each a piece of its kind. */
const lines = standard.happenings.flatMap((happening): Held[] => {
  if (happening.at > 0) return [];
  if (happening.kind === 'say') return [drawn('say', { who: happening.who, text: happening.text })];
  if (happening.kind === 'join') return [drawn('join', { who: happening.who, word: 'joined 👋' })];
  return happening.kind === 'notice' ? [drawn('notice', { text: happening.text })] : [];
});
const joins = standard.happenings.filter(({ kind, at }) => kind === 'join' && at === 0).length;

/** The whole page at the show's start, element for element. */
const atStart = filled(make.page, { title: standard.title, seller: standard.seller, watching: String(standard.watching + joins) }, (made, way) => {
  if (typeof made === 'string') return made;
  if (isAt(way, make.page.spots.auction)) return drawn('idle', {});
  if (isAt(way, make.page.spots.lines)) return { ...made, inside: [...made.inside, ...lines] };
  if (isAt(way, make.page.spots.waiting)) return { ...made, inside: [...made.inside, ...standard.lineup.map((item) => drawn('product', { item }))] };
  return made;
});

/** What the page holds at the auction's spot. */
function auctionIn(page: Held): Held {
  let found = page;
  for (const child of make.page.spots.auction?.way ?? []) found = typeof found === 'string' ? found : (found.inside[child] ?? '');
  return found;
}

test("1. the page at the show's start is the make's, element for element", async ({ page, fake }) => {
  await page.goto(addresses.live);
  expect(lines).toHaveLength(3);
  expect(await held(page)).toEqual(atStart);
  expect(fake.refused()).toEqual([]);
});

const [first = '', second = ''] = standard.lineup;
const states: { at: number; kind: Kind; words: Words }[] = [
  { at: 24_000, kind: 'selling', words: { item: first, bid: '$4', bidder: 'brass_lantern', left: '26' } },
  { at: 50_000, kind: 'sold', words: { item: first, bid: '$17', bidder: 'brass_lantern' } },
  { at: 85_000, kind: 'unsold', words: { item: second } },
];
for (const { at, kind, words } of states) {
  test(`1. an auction that is ${kind} is the make's piece of that kind`, async ({ page, fake }) => {
    await page.goto(addresses.live);
    await fake.tab(page).to(at);
    expect(auctionIn(await held(page))).toEqual(drawn(kind, words));
  });
}
