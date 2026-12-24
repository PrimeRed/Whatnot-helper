// The map of Whatnot's own page, written from the owner's copies of
// December 2026. A copy holds no word (D12), so each thing is known by
// its names, attributes, nesting and order. By what each was told to be
// what it is: docs/modules/fake-from-capture.md, Built.
import type { Map, Shape } from './map';
import { type El, elementAt, elements, type Find, isElement, type Spot, words } from './tree';

const kid = (element: El | undefined, at: number): El | undefined => {
  const found = element?.kids[at];
  return isElement(found) ? found : undefined;
};
const last = (element: El): El | undefined => kid(element, element.kids.length - 1);
const has = (element: El | undefined, name: string, attribute?: string, value?: string): boolean =>
  element?.kids.some((inside) => isElement(inside) && inside.name === name && (attribute === undefined || (value === undefined ? attribute in inside.attrs : inside.attrs[attribute] === value))) ?? false;
const names = (element: El | undefined): string => element?.kids.map((inside) => (isElement(inside) ? inside.name : 'text')).join(' ') ?? '';

/** Each way that `find` gives, gone further down, where something is there. */
const down = (find: Find, ...further: number[]): Find =>
  (tree) => find(tree).map(({ way }): Spot => ({ way: [...way, ...further] })).filter(({ way }) => elementAt(tree, way) !== undefined);
/** What `find` finds inside each element that `outer` finds. */
const inside = (outer: Find, find: Find): Find =>
  (tree) => outer(tree).flatMap(({ way }) => {
    const element = elementAt(tree, way);
    return element ? find(element).map((spot): Spot => ({ ...spot, way: [...way, ...spot.way] })) : [];
  });
/** The text that stands at a way down, with nothing beside it. */
const textAt = (...way: number[]): Find => (tree) => {
  const holder = elementAt(tree, way);
  return names(holder) === 'text' ? [{ way: [...way, 0] }] : [];
};

// The column of the products: its header has the show's title and a row
// of tabs, of which the second is open while the products to auction show.
const isHead = (element: El): boolean => element.name === 'header' && has(element, 'strong', 'title') && has(element, 'div', 'role', 'tablist');
const head = elements(isHead);
const scroller = elements(({ name, attrs }) => name === 'div' && attrs.tabindex === '0' && !('role' in attrs));
const PRODUCTS = 1;
/** The one tab that is open. With none or two the tabs are not as the map knows them, and it gives nothing. */
const openTab = (tree: El): number | undefined => {
  const open = head(tree).flatMap(({ way }) =>
    (kid(kid(elementAt(tree, way), 1), 0)?.kids ?? []).flatMap((tab, at) => (isElement(tab) && kid(tab, 0)?.attrs['aria-selected'] === 'true' ? [at] : [])));
  return open.length === 1 ? open[0] : undefined;
};
const lineup = elements((element, above) => {
  const column = above.at(-1);
  return column?.kids.some((beside) => isElement(beside) && isHead(beside)) === true && element.name === 'div' && scroller(element).length > 0;
});
const waiting = down(inside(lineup, scroller), 0, 0);

const chat = elements((element) => element.name === 'section' && has(element, 'h2'));

// What Whatnot draws over the picture: its controls, and under them the
// place of the auction.
const isGroup = elements(({ attrs }) => attrs.role === 'group');
const overlay = elements((element) => {
  const [controls, stage] = [kid(element, 0), kid(element, 1)];
  return element.name === 'section' && controls?.name === 'section' && stage?.name === 'section' && isGroup(controls).length > 0;
});

// The auction's place: who bids, once someone does, then the item on the
// left, and on the right the price and, while it runs, the time.
const sale = (stage: El): El | undefined => kid(kid(stage, 0), 0);
const buyer = (stage: El): El | undefined => (has(kid(sale(stage), 0), 'button') ? kid(sale(stage), 0) : undefined);
const itemAt = (stage: El): number[] => [0, 0, buyer(stage) ? 1 : 0];
const sides = (stage: El): El | undefined => elementAt(stage, itemAt(stage));
const item = (stage: El): El | undefined => kid(kid(sides(stage), 0), 0);
const runs = (stage: El): boolean => names(kid(sides(stage), 1)) === 'div section';
const isStage = (stage: El): boolean => names(sides(stage)) === 'section section' && has(item(stage), 'strong');
const sold = { item: (stage: El) => textAt(...itemAt(stage), 0, 0, 0)(stage), bid: (stage: El) => textAt(...itemAt(stage), 1, 0)(stage) };
const bidder = textAt(0, 0, 0, 0, 1, 0);

// A line of the chat: a picture, then the name over the words. A line
// with a badge or a link is one too, and not taken for the example.
const lines = down(inside(chat, scroller), 0, 0);
const isPlainLine = (line: El): boolean => {
  const both = kid(kid(line, 0), 0);
  const said = kid(both, 1);
  return names(both) === 'button div' && names(said) === 'div span' && names(kid(said, 0)) === 'button';
};
const said = (word: string): Shape => ({ fits: isPlainLine, words: { who: textAt(0, 0, 1, 0, 0, 0), [word]: textAt(0, 0, 1, 1) } });

export const whatnot: Map = {
  places: {
    head,
    // Two elements hold a `video`: this one stands under what Whatnot
    // draws over the picture.
    video: elements((element) => element.name === 'div' && has(element, 'video', 'aria-hidden', 'true')),
    chat,
    auction: down(overlay, 1),
    lineup,
    title: inside(head, words((_, above) => above.at(-1)?.name === 'strong')),
    // Between the clock and the show's address.
    watching: inside(
      elements((element, above) => {
        const beside = above.at(-1)?.kids ?? [];
        const after = beside[beside.indexOf(element) + 1];
        return element.name === 'button' && isElement(after) && after.name === 'input' && 'readonly' in after.attrs;
      }),
      words((_, above) => above.at(-1)?.name === 'span'),
    ),
    lines,
    box: inside(chat, inside(elements(({ name }) => name === 'form'), elements(({ name, attrs }) => name === 'input' && 'placeholder' in attrs))),
    waiting: (tree) => (openTab(tree) === PRODUCTS ? waiting(tree) : []),
  },
  // Another tab is open, as "Sold". Where no one tab is, the copy is not
  // passed over, and fails by `waiting`.
  away: (tree) => {
    const open = openTab(tree);
    return open !== undefined && open !== PRODUCTS;
  },
  kinds: {
    say: said('text'),
    // Whatnot makes a join as it makes a message, as the owner tells it.
    join: said('word'),
    product: { fits: (row) => names(kid(kid(row, 0), 0)) === 'div section', words: { item: textAt(0, 0, 1, 0, 0) } },
    selling: { fits: (stage) => isStage(stage) && buyer(stage) !== undefined && runs(stage), words: { ...sold, bidder, left: (stage) => textAt(...itemAt(stage), 1, 1, 0)(stage) } },
    sold: { fits: (stage) => isStage(stage) && buyer(stage) !== undefined && !runs(stage), words: { ...sold, bidder } },
    // How many are left stands under the item again, and nobody bid.
    unsold: { fits: (stage) => isStage(stage) && buyer(stage) === undefined && !runs(stage) && last(item(stage) ?? stage)?.name === 'strong' && (item(stage)?.kids.length ?? 0) > 1, words: { item: sold.item } },
  },
};
