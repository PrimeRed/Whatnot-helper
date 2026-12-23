// The live screen's parts, as the show's start has them. Their
// structure is a guess made by hand: no reader of Whatnot's page is
// built on it.
import type { Part } from '../changes';
import type { Start } from '../files';
import type { Happening } from '../show';
import { el } from './element.js';
import { hash } from './names.js';
import { picture } from './picture.js';

/** What makes each part, in the order they stand on the screen. */
export function makersOf({ show, picture: width }: Pick<Start, 'show' | 'picture'>): Record<Part, () => HTMLElement> {
  const begun = show.happenings.filter(({ at }) => at === 0);
  return {
    head: () => head(show.title, show.seller, show.watching + begun.filter(({ kind }) => kind === 'join').length),
    video: () => el('section', { class: 'part video', 'aria-label': 'Picture' }, picture(width)),
    chat: () => chat(begun),
    auction,
    lineup: () => lineup(show.lineup),
  };
}

function head(title: string, seller: string, watching: number): HTMLElement {
  return el(
    'section',
    { class: 'part head', 'aria-labelledby': 'show-title' },
    el('h1', { class: 'title', id: 'show-title' }, title),
    el('p', { class: 'words' }, el('span', { class: 'who' }, seller)),
    el('p', { class: 'words' }, el('span', { class: 'count' }, String(watching)), ' ', el('span', { class: 'count-word' }, 'watching')),
  );
}

function chat(happenings: readonly Happening[]): HTMLElement {
  return el(
    'section',
    { class: 'part chat', 'aria-label': 'Chat' },
    el('div', { class: 'lines', role: 'log', 'aria-label': 'Lines' }, ...happenings.map(line)),
    el('div', { class: 'entry' }, el('label', { class: 'box-label', for: 'box' }, 'Say something'), el('input', { class: 'box', id: 'box', type: 'text' })),
  );
}

function line(happening: Happening): HTMLElement {
  switch (happening.kind) {
    case 'say':
      return from(happening.who, 'said', happening.text);
    case 'join':
      return from(happening.who, 'joined', 'joined');
    case 'notice':
      return el('p', { class: 'line notice' }, happening.text);
  }
}

function from(who: string, how: string, words: string): HTMLElement {
  return el('div', { class: 'line', 'data-viewer-id': `viewer-${hash(who)}` }, el('span', { class: 'who' }, who), el('span', { class: how }, words));
}

function auction(): HTMLElement {
  return el(
    'section',
    { class: 'part auction', 'aria-labelledby': 'auction-title' },
    el('h2', { class: 'title', id: 'auction-title' }, 'Auction'),
    el('div', { class: 'state', role: 'status' }, el('p', { class: 'words' }, 'Nothing is on sale')),
  );
}

function lineup(items: readonly string[]): HTMLElement {
  return el(
    'section',
    { class: 'part lineup', 'aria-labelledby': 'lineup-title' },
    el('h2', { class: 'title', id: 'lineup-title' }, 'Line-up'),
    el('ol', { class: 'waiting' }, ...items.map((item) => el('li', { class: 'product', 'data-product-id': `product-${hash(item)}` }, item))),
  );
}

/** What stands under the parts and is none of them: it holds what looks private, for a saved copy to drop. */
export function foot({ email, token }: Start['planted']): HTMLElement {
  return el(
    'footer',
    { class: 'foot' },
    el('p', { class: 'words', 'data-account': email }, 'Signed in as ', el('span', { class: 'account' }, email)),
    el('p', { class: 'words', 'data-stream-key': token }, 'Stream key ', el('span', { class: 'key' }, token)),
    el('a', { class: 'help', href: 'https://help.elsewhere.example/sellers' }, 'Help for sellers'),
  );
}
