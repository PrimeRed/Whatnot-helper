// What the tests of this module share: a made-up page, its copies, a
// map of it, and a make drawn. It is this module's own: no other may
// import it.
import { fileOf, scrub, type Took } from '@/page-capture';
import { type El, type Make, type Map, type Piece, read, type Saved, type Txt } from '@/fake-from-capture';
import { elements, type Find, isElement, words } from './tree';

/** What a made-up page shows. Its words, class names and ids are all of `salt`, so that two differ in each. */
export type Shown = { salt?: string; lines?: readonly string[]; products?: number; auction?: string; tab?: 'products' | 'sales' };

const line = {
  say: (salt: string) => `<div class="${salt}"><b>${salt} who</b><span>${salt} words</span></div>`,
  join: (salt: string) => `<div class="${salt}"><i>${salt} who</i><em>joined</em></div>`,
  notice: (salt: string) => `<p class="${salt}">${salt} notice</p>`,
  pinned: (salt: string) => `<div role="note"><b>${salt} who</b><u>${salt} pinned</u></div>`,
};
export const kindsOfLine = Object.keys(line);

const auctions: Record<string, (salt: string) => string> = {
  selling: (salt) => `<h3>${salt} item</h3><p><b>$17</b><i>${salt} bidder</i></p><time>0:27</time>`,
  sold: (salt) => `<h3>${salt} item</h3><p><b>$17</b><i>${salt} bidder</i></p>`,
  unsold: (salt) => `<h3>${salt} item</h3>`,
  idle: (salt) => `<small>${salt} nothing</small>`,
};

/** A page of its own, in which nothing runs, with a `div` inside a `p`. */
export function pageOf({ salt = 'one', lines = kindsOfLine, products = 3, auction = 'selling', tab = 'products' }: Shown = {}): Document {
  const said = lines.map((kind) => line[kind as keyof typeof line](salt)).join('');
  const rows = Array.from({ length: products }, (_, at) => `<li class="${salt}"><strong>${salt} ${String(at)}</strong><button type="button" aria-label="${salt}">$2</button></li>`).join('');
  const page = new DOMParser().parseFromString(
    `<!doctype html><html><head><title>${salt}</title></head><body><nav><a href="/${salt}">${salt} <b>home</b></a></nav><main id="${salt}">`
    + `<header><h1>${salt} title</h1><a aria-label="${salt} seller" href="/"></a><p>132</p></header>`
    + '<figure><video></video></figure>'
    + `<section aria-label="${salt}"><div role="log" tabindex="0">${said}</div><label for="${salt}-box">${salt}</label><input id="${salt}-box" type="text"></section>`
    + `<section aria-live="polite">${auctions[auction]?.(salt) ?? ''}</section>`
    + `<aside><h2>${salt}</h2>${tab === 'products' ? `<ul>${rows}</ul>` : `<ol><li>${salt} sale</li></ol>`}</aside>`
    + `</main><footer><p></p><img alt="${salt}"></footer></body></html>`,
    'text/html',
  );
  const nested = page.createElement('div');
  nested.append(salt);
  page.body.lastElementChild?.firstElementChild?.append(nested);
  return page;
}

/** A day of December 2026, and a time of it. */
export const at = (day: number, hour = 18, minute = 45, second = 30): Date => new Date(2026, 11, day, hour, minute, second);

/** The file of a page's copy, as Capture saves it. */
export function filed(page: Document, made = at(20)): { name: string; text: string; took: Took } {
  const copy = scrub(page.documentElement);
  const file = fileOf(copy, made, '0.1.0');
  if (!file.ok) throw new Error('the test\'s copy is not clean');
  return { ...file.value, took: copy.took };
}

/** A page's copy, read back. */
export function savedOf(page: Document, made?: Date, name?: string): Saved {
  const file = filed(page, made);
  const saved = read(name ?? file.name, file.text);
  if (!saved.ok) throw new Error(`the test's copy is not read: ${JSON.stringify(saved.reason)}`);
  return saved.value;
}

const named = (name: string) => elements((element) => element.name === name);
/** The one text inside each element of that name. */
const wordIn = (name: string) => words((_, above) => above.at(-1)?.name === name);
const labelled = (name: string, label: string): Find => (tree) =>
  elements((element) => element.name === name && label in element.attrs)(tree).map((spot) => ({ ...spot, label }));
const kidsAre = (element: El, ...names: string[]) => element.kids.map((kid) => (isElement(kid) ? kid.name : 'a text')).join() === names.join();

/** A map of the made-up page. */
export const map: Map = {
  places: {
    head: named('header'),
    video: named('figure'),
    chat: elements((element) => element.name === 'section' && 'aria-label' in element.attrs),
    auction: elements((element) => element.attrs['aria-live'] === 'polite'),
    lineup: named('aside'),
    title: wordIn('h1'),
    seller: labelled('a', 'aria-label'),
    watching: words((_, above) => above.at(-1)?.name === 'p' && above.at(-2)?.name === 'header'),
    lines: elements((element) => element.attrs.role === 'log'),
    box: named('input'),
    waiting: named('ul'),
  },
  away: (page) => named('ol')(page).length > 0,
  kinds: {
    say: { fits: (piece) => kidsAre(piece, 'b', 'span'), words: { who: wordIn('b'), text: wordIn('span') } },
    join: { fits: (piece) => kidsAre(piece, 'i', 'em'), words: { who: wordIn('i'), word: wordIn('em') } },
    notice: { fits: (piece) => piece.name === 'p', words: { text: wordIn('p') } },
    product: { fits: (piece) => piece.name === 'li', words: { item: wordIn('strong') } },
    selling: { fits: (piece) => kidsAre(piece, 'h3', 'p', 'time'), words: { item: wordIn('h3'), bid: wordIn('b'), bidder: wordIn('i'), left: wordIn('time') } },
    sold: { fits: (piece) => kidsAre(piece, 'h3', 'p'), words: { item: wordIn('h3'), bidder: wordIn('i'), bid: wordIn('b') } },
    unsold: { fits: (piece) => kidsAre(piece, 'h3'), words: { item: wordIn('h3') } },
    idle: { fits: (piece) => kidsAre(piece, 'small'), words: {} },
  },
};

type Words = Readonly<Record<string, string>>;
/** What a make is drawn with: a show's words, its lines and products, and the auction's state. */
export type Show = { page: Words; lines: readonly { kind: keyof Make['pieces']; words: Words }[]; waiting: readonly Words[]; auction: { kind: keyof Make['pieces']; words: Words } };

/** Draws a make as Behaviour has it. The fake's own drawing is `fake-whatnot`'s. */
export function drawn(made: Make, show: Show): Document {
  const page = new DOMParser().parseFromString('<!doctype html>', 'text/html');
  const pieceOf = (kind: keyof Make['pieces']): Piece => {
    const piece = made.pieces[kind];
    if (!piece) throw new Error(`the make has no ${kind}`);
    return piece;
  };
  const build = (piece: Piece, filled: Words): Element => {
    const put = (node: El | Txt, way: readonly number[]): Node => {
      const [word, spot] = Object.entries(piece.spots).find(([name, { way: to }]) => name in filled && to.join() === way.join()) ?? [];
      if (!isElement(node)) return page.createTextNode(word === undefined ? `${node.text} ${String(node.n)}` : (filled[word] ?? ''));
      const isPage = piece === made.page;
      if (isPage && way.join() === made.page.spots.auction?.way.join()) return build(pieceOf(show.auction.kind), show.auction.words);
      const element = page.createElementNS(node.name === 'svg' ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', node.name);
      for (const [name, value] of Object.entries(node.attrs)) element.setAttribute(name, value);
      if (word !== undefined && spot?.label !== undefined) element.setAttribute(spot.label, filled[word] ?? '');
      element.append(...node.kids.map((kid, at) => put(kid, [...way, at])));
      if (isPage && way.join() === made.page.spots.lines?.way.join()) element.append(...show.lines.map((said) => build(pieceOf(said.kind), said.words)));
      if (isPage && way.join() === made.page.spots.waiting?.way.join()) element.append(...show.waiting.map((words) => build(pieceOf('product'), words)));
      return element;
    };
    return put(piece.tree, []) as Element;
  };
  page.documentElement.replaceWith(build(made.page, show.page));
  return page;
}
