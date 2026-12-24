// Line 2 of docs/modules/fake-from-capture.md, its second half: the
// make is of the latest copy.
import { describe, expect, it } from 'vitest';
import { compare, type El, make, type Make, type Map, type Saved } from '@/fake-from-capture';
import { at, drawn, map, pageOf, savedOf, type Show, type Shown } from './stand-ins.testing';
import { elementAt, nodeAt } from './tree';

function made(copies: readonly Saved[], by: Map = map): Make {
  const result = make(copies, by);
  if (!result.ok) throw new Error(`no make: ${JSON.stringify(result.reason)}`);
  return result.value;
}
const copy = (shown: Shown, date = at(20), name?: string) => savedOf(pageOf(shown), date, name);

/** The tree without the children of the chat's lines and the products. */
function emptied(root: El): El {
  const without = (element: El): El => ({
    ...element,
    kids: element.attrs.role === 'log' || element.name === 'ul' ? [] : element.kids.map((kid) => ('kids' in kid ? without(kid) : kid)),
  });
  return without(root);
}

describe('2. the make is of the latest copy', () => {
  const [first, second, third] = [copy({ salt: 'one' }, at(20)), copy({ salt: 'two', products: 1 }, at(21)), copy({ salt: 'three', products: 2 }, at(21, 19))];

  it.each([[[first, second, third]], [[third, first, second]], [[second, third, first]]])('in whatever order the copies come', (copies) => {
    const result = made(copies);
    expect(result.copy).toBe(third.name);
    expect(result.page.tree).toEqual(emptied(third.root));
    expect(result.from).toEqual({});
  });

  it('and of two of one minute, of the one whose name sorts last', () => {
    const [a, b] = [copy({ salt: 'one' }, at(20), 'a.txt'), copy({ salt: 'two' }, at(20), 'b.txt')];
    expect(made([a, b]).copy).toBe('b.txt');
    expect(made([b, a]).copy).toBe('b.txt');
  });

  it('has a spot for each place, and a piece of each kind with a spot for each word', () => {
    const { page, pieces } = made([copy({})]);
    expect(Object.keys(page.spots)).toEqual(['head', 'video', 'chat', 'auction', 'lineup', 'title', 'seller', 'watching', 'lines', 'box', 'waiting']);
    expect(elementAt(page.tree, page.spots.lines?.way ?? [])).toMatchObject({ name: 'div', attrs: { role: 'log' }, kids: [] });
    expect(nodeAt(page.tree, page.spots.watching?.way ?? [])).toMatchObject({ text: 'Number' });
    expect(page.spots.seller).toMatchObject({ label: 'aria-label' });
    expect(Object.keys(pieces)).toEqual(['say', 'join', 'notice', 'product', 'selling']);
    expect(pieces.say).toMatchObject({ tree: { name: 'div' }, spots: { who: { way: [0, 0] }, text: { way: [1, 0] } } });
    expect(Object.keys(pieces.selling?.spots ?? {})).toEqual(['item', 'bid', 'bidder', 'left']);
  });

  const said: Show['lines'] = [{ kind: 'say', words: { who: 'a', text: 'b' } }, { kind: 'join', words: { who: 'c', word: 'joined' } }, { kind: 'notice', words: { text: 'd' } }];
  it.each([
    ['selling', { item: 'an item', bid: '$4', bidder: 'e', left: '30' }],
    ['sold', { item: 'an item', bid: '$4', bidder: 'e' }],
    ['unsold', { item: 'an item' }],
    ['idle', {}],
  ] as const)('drawn with a show in it, and copied again, it is the copy it was made of: %s', (auction, words) => {
    const from = copy({ auction });
    const page = drawn(made([from]), { page: { title: 'f', seller: 'g', watching: '41' }, lines: [...said, ...said], waiting: [{ item: 'h' }], auction: { kind: auction, words } });
    expect(page.querySelector('h1')?.textContent).toBe('f');
    expect(page.querySelector('header a')?.getAttribute('aria-label')).toBe('g');
    const differences = compare(from.root, savedOf(page).root);
    // The one kind of line that the map does not know.
    expect(differences.map(({ what, thing }) => [what, thing])).toEqual([['gone', '<div role="note">']]);
    expect(differences[0]?.way.slice(-2)).toEqual(['div', 'div']);
  });

  it('takes a kind that the latest lacks from the newest older copy that shows it, and names one that none shows', () => {
    const quiet = copy({ salt: 'late', lines: ['say'], products: 0, auction: 'idle' }, at(23));
    const sold = copy({ salt: 'sold', lines: ['join'], products: 1, auction: 'sold' }, at(22));
    const older = copy({ salt: 'older', lines: ['say', 'join'], products: 2, auction: 'selling' }, at(21));
    const result = made([older, quiet, sold]);
    expect(result.from).toEqual({ join: sold.name, product: sold.name, selling: older.name, sold: sold.name });
    expect(result.lacks).toEqual(['notice', 'unsold']);
    expect(result.pieces.join?.tree).toEqual(elementAt(sold.root, made([sold]).page.spots.lines?.way ?? [])?.kids[0]);
    expect(Object.keys(result.pieces)).toEqual(['say', 'join', 'product', 'selling', 'sold', 'idle']);
  });

  it('passes over an example that lacks one of its words, or has it twice', () => {
    const page = pageOf({ lines: ['say', 'say', 'say'] });
    const [one, two] = page.querySelectorAll('[role="log"] > div');
    one?.querySelector('span')?.replaceChildren();
    two?.querySelector('span')?.append(page.createElement('br'), 'more');
    const result = made([savedOf(page)]);
    expect(result.pieces.say?.tree.kids[1]).toMatchObject({ kids: [{ text: 'Text' }] });
  });

  it.each([
    ['in no element', 'aside', 0],
    ['in two', 'aside', 2],
  ])('a place found %s fails it, with its name and that number', (_, selector, found) => {
    const page = pageOf({});
    const place = page.querySelector(selector);
    if (found === 0) place?.remove();
    else place?.after(place.cloneNode(true));
    // `waiting` is not there once either: the first in the table's order is named.
    expect(make([savedOf(page, at(21)), copy({})], map)).toEqual({ ok: false, reason: { kind: 'not-once', place: 'lineup', found } });
  });

  it('passes over a later copy with another tab open where the products stand, and takes from it only a kind that the page lacks', () => {
    const older = copy({ salt: 'older', lines: ['say', 'join'], auction: 'unsold' }, at(20));
    const page = copy({ salt: 'page', lines: ['say'], auction: 'selling' }, at(21));
    const sales = copy({ salt: 'sales', lines: ['say', 'join', 'notice'], auction: 'sold', tab: 'sales' }, at(22));
    const result = made([older, sales, page]);
    expect(result.copy).toBe(page.name);
    expect(result.page.tree).toEqual(emptied(page.root));
    expect(result.from).toEqual({ join: sales.name, notice: sales.name, sold: sales.name, unsold: older.name });
    expect(result.lacks).toEqual(['idle']);
  });

  it('a later copy without the products and with no other tab open is not passed over', () => {
    const broken = pageOf({});
    broken.querySelector('ul')?.remove();
    expect(make([copy({}), savedOf(broken, at(21))], map)).toEqual({ ok: false, reason: { kind: 'not-once', place: 'waiting', found: 0 } });
  });

  it('with another tab open in every copy there is no make', () => {
    expect(make([copy({ tab: 'sales' }), copy({ tab: 'sales' }, at(21))], map)).toEqual({ ok: false, reason: { kind: 'not-once', place: 'waiting', found: 0 } });
  });

  it('a place that Whatnot\'s page may be without has no spot where the map has none', () => {
    const { seller, ...places } = map.places;
    expect(seller).toBeDefined();
    const result = made([copy({})], { ...map, places });
    expect(Object.keys(result.page.spots)).not.toContain('seller');
    expect(result.lacks).toEqual(['sold', 'unsold', 'idle']);
  });
});
