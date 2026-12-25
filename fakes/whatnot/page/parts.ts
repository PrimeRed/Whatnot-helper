// The live screen's parts, as trees, from where the show stands. Their
// structure is a guess made by hand: no reader of Whatnot's page is
// built on it.
import type { Part } from '../changes';
import type { Start } from '../files';
import type { Line, Sale, Stand } from '../stand';
import { hash } from './names.js';
import { tree, type Tree } from './tree.js';

/** Each part, in the order they stand on the screen. */
export function partsOf(stand: Stand): Record<Part, Tree> {
  return {
    head: head(stand),
    video: tree('section', { class: 'part video', 'aria-label': 'Picture' }, tree('video', { class: 'picture', autoplay: '', muted: '', playsinline: '' })),
    chat: chat(stand.lines),
    auction: auction(stand.sale),
    lineup: lineup(stand.waiting),
  };
}

const row = (...inside: Tree['inside']) => tree('p', { class: 'words' }, ...inside);
const who = (name: string) => tree('span', { class: 'who' }, name);
export const dollars = (amount: number) => `$${String(amount)}`;
const price = (amount: number) => tree('span', { class: 'price' }, dollars(amount));

function head({ title, seller, watching }: Stand): Tree {
  return tree(
    'section',
    { class: 'part head', 'aria-labelledby': 'show-title' },
    tree('h1', { class: 'title', id: 'show-title' }, title),
    row(who(seller)),
    row(tree('span', { class: 'count' }, String(watching)), ' ', tree('span', { class: 'count-word' }, 'watching')),
  );
}

function chat(lines: readonly Line[]): Tree {
  return tree(
    'section',
    { class: 'part chat', 'aria-label': 'Chat' },
    tree('div', { class: 'lines', role: 'log', 'aria-label': 'Lines' }, ...lines.map(line)),
    tree('div', { class: 'entry' }, tree('label', { class: 'box-label', for: 'box' }, 'Say something'), tree('input', { class: 'box', id: 'box', type: 'text' })),
  );
}

/** A join's words on Whatnot's page, as the owner gave them. */
export const JOINED = 'joined 👋';

export function line(said: Line): Tree {
  switch (said.kind) {
    case 'say':
      return from(said.who, 'said', said.text);
    case 'join':
      return from(said.who, 'joined', JOINED);
    case 'notice':
      return tree('p', { class: 'line notice' }, said.text);
  }
}

function from(name: string, how: string, words: string): Tree {
  return tree('div', { class: 'line', 'data-viewer-id': `viewer-${hash(name)}` }, who(name), tree('span', { class: how }, words));
}

export function auction(sale: Sale): Tree {
  return tree(
    'section',
    { class: 'part auction', 'aria-labelledby': 'auction-title' },
    tree('h2', { class: 'title', id: 'auction-title' }, 'Auction'),
    tree('div', { class: 'state', role: 'status' }, ...rows(sale)),
  );
}

function rows(sale: Sale): Tree[] {
  switch (sale.state) {
    case 'idle':
      return [row('Nothing is on sale')];
    case 'selling':
      return [
        row(sale.item),
        sale.bidder === null ? row('Opening bid ', price(sale.bid)) : row('Top bid ', price(sale.bid), ' by ', who(sale.bidder)),
        row('Time left ', tree('span', { class: 'left' }, String(sale.left))),
      ];
    case 'sold':
      return [row(sale.item), row('Sold to ', who(sale.bidder), ' for ', price(sale.bid))];
    case 'unsold':
      return [row(sale.item), row('Not sold')];
  }
}

function lineup(items: readonly string[]): Tree {
  return tree(
    'section',
    { class: 'part lineup', 'aria-labelledby': 'lineup-title' },
    tree('h2', { class: 'title', id: 'lineup-title' }, 'Line-up'),
    tree('ol', { class: 'waiting' }, ...items.map(product)),
  );
}

export function product(item: string): Tree {
  return tree('li', { class: 'product', 'data-product-id': `product-${hash(item)}` }, item);
}

/** What stands under the parts and is none of them: it holds what looks private, for a saved copy to drop. */
export function foot({ email, token }: Start['planted']): Tree {
  return tree(
    'footer',
    { class: 'foot' },
    tree('p', { class: 'words', 'data-account': email }, 'Signed in as ', tree('span', { class: 'account' }, email)),
    tree('p', { class: 'words', 'data-stream-key': token }, 'Stream key ', tree('span', { class: 'key' }, token)),
    tree('a', { class: 'help', href: 'https://help.elsewhere.example/sellers' }, 'Help for sellers'),
  );
}
