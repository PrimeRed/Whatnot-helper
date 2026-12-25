// A make of this module's own tests, and the page it gives, written out
// by hand. It holds what HTML's own reading would move, a `div` inside a
// `p`; it lacks two kinds, `notice` and `sold`; and the seller's name
// and the bid have no spot.
import type { Page } from '@playwright/test';
import type { Make } from '../../fakes/whatnot/index';

type El = Make['page']['tree'];
type Txt = Exclude<El['kids'][number], El>;

const el = (name: string, attrs: Record<string, string> = {}, ...kids: El['kids'][number][]): El => ({ name, attrs, kids });
const txt = (text: Txt['text'], n: number): Txt => ({ text, n });

export const make: Make = {
  page: {
    tree: el(
      'html',
      { dir: 'ltr' },
      el('head', {}, el('title', {}, txt('Text', 1))),
      el(
        'body',
        {},
        el('nav', {}, el('a', { href: 'https://example.invalid/', 'aria-describedby': 'id-1' }, txt('Text', 2)), el('svg')),
        el('p', {}, el('div', { id: 'id-1' }, el('b', {}, txt('Text', 3)), el('i', {}, txt('Text', 4)), el('span', { role: 'status' }, txt('Number', 5), txt('Text', 6)))),
        el(
          'main',
          {},
          el('div', {}, el('span', {}, txt('Time', 7)), el('div', {}, el('video'), el('video'))),
          el(
            'section',
            { 'aria-labelledby': 'id-2' },
            el('h2', { id: 'id-2' }, txt('Text', 8)),
            el('ul', { role: 'log' }),
            el('label', { for: 'id-3' }, txt('Text', 9)),
            el('input', { id: 'id-3', type: 'text', placeholder: 'Text 10' }),
          ),
          el('div', { 'aria-live': 'polite' }, el('p', {}, txt('Text', 11))),
          el('div', {}, el('ol'), el('button', { type: 'button', disabled: '' }, txt('Text', 12))),
        ),
      ),
      el('div', { hidden: '' }),
    ),
    spots: {
      head: { way: [1, 1, 0] },
      title: { way: [1, 1, 0, 0, 0] },
      watching: { way: [1, 1, 0, 2, 0] },
      video: { way: [1, 2, 0] },
      chat: { way: [1, 2, 1] },
      lines: { way: [1, 2, 1, 1] },
      box: { way: [1, 2, 1, 3] },
      auction: { way: [1, 2, 2] },
      lineup: { way: [1, 2, 3] },
      waiting: { way: [1, 2, 3, 0] },
    },
  },
  pieces: {
    say: {
      tree: el('li', {}, el('p', {}, el('div', {}, txt('Text', 20)), txt('Time', 21), el('div', {}, txt('Text', 22)))),
      spots: { who: { way: [0, 0, 0] }, text: { way: [0, 2, 0] } },
    },
    // Who joined stands in a label.
    join: { tree: el('li', { 'aria-label': 'Text 23' }, el('em', {}, txt('Text', 24))), spots: { who: { way: [], label: 'aria-label' }, word: { way: [0, 0] } } },
    product: { tree: el('li', {}, el('span', {}, txt('Text', 25)), el('button', { type: 'button' }, txt('Text', 26))), spots: { item: { way: [0, 0] } } },
    selling: {
      tree: el('div', { 'aria-live': 'polite' }, el('h3', {}, txt('Text', 27)), el('p', {}, txt('Money', 28), el('span', {}, txt('Text', 29))), el('span', { role: 'timer' }, txt('Time', 30))),
      spots: { item: { way: [0, 0] }, bidder: { way: [1, 1, 0] }, left: { way: [2, 0] } },
    },
    unsold: { tree: el('div', { 'aria-live': 'polite' }, el('h3', {}, txt('Text', 31)), el('b', {}, txt('Text', 32))), spots: { item: { way: [0, 0] } } },
    idle: { tree: el('div', { 'aria-live': 'polite' }, el('p', {}, txt('Text', 33))), spots: {} },
  },
};

/** The make with something else in its page: the rest is as it was. */
export function withPage(change: (page: Make['page']) => Make['page']): Make {
  return { ...make, page: change(make.page) };
}

/** A line, a sale or a product, as the lines of what the page then holds. */
type Rows = readonly string[];
const deeper = (rows: Rows) => rows.map((row) => `  ${row}`);

export const said = (who: string, text: string): Rows => ['<li>', '  <p>', '    <div>', `      "${who}"`, '    "Time 21"', '    <div>', `      "${text}"`];
export const joined = (who: string): Rows => [`<li aria-label="${who}">`, '  <em>', '    "joined 👋"'];
export const noticed = (text: string): Rows => ['<p data-by-hand="">', `  "${text}"`];
export const waits = (item: string): Rows => ['<li>', '  <span>', `    "${item}"`, '  <button type="button">', '    "Text 26"'];
export const idle: Rows = ['<div aria-live="polite">', '  <p>', '    "Text 33"'];
export const unsold = (item: string): Rows => ['<div aria-live="polite">', '  <h3>', `    "${item}"`, '  <b>', '    "Text 32"'];
export const selling = (item: string, bidder: string, left: number): Rows => [
  '<div aria-live="polite">',
  '  <h3>',
  `    "${item}"`,
  '  <p>',
  '    "Money 28"',
  '    <span>',
  `      "${bidder}"`,
  '  <span role="timer">',
  `    "${String(left)}"`,
];
export const sold = (item: string, bidder: string, bid: string): Rows => [
  '<section aria-labelledby="(made up)" data-by-hand="">',
  '  <h2 id="(made up)">',
  '    "Auction"',
  '  <div role="status">',
  '    <p>',
  `      "${item}"`,
  '    <p>',
  '      "Sold to "',
  '      <span>',
  `        "${bidder}"`,
  '      " for "',
  '      <span>',
  `        "${bid}"`,
];

export type Shown = { readonly title: string; readonly watching: number; readonly lines: readonly Rows[]; readonly sale: Rows; readonly waiting: readonly string[] };
export const wordParts = ['head', 'chat', 'auction', 'lineup'] as const;

/** Each part of the make's page, as the page first makes it. */
export function partsWith({ title, watching, lines, sale, waiting }: Shown): Record<(typeof wordParts)[number] | 'video', Rows> {
  return {
    head: ['<div id="id-1">', '  <b>', `    "${title}"`, '  <i>', '    "Text 4"', '  <span role="status">', `    "${String(watching)}"`, '    "Text 6"'],
    video: ['<div>', '  <span>', '    "Time 7"', '  <div>', '    <video>', '    <video>'],
    chat: [
      '<section aria-labelledby="id-2">',
      '  <h2 id="id-2">',
      '    "Text 8"',
      '  <ul role="log">',
      ...deeper(deeper(lines.flat())),
      '  <label for="id-3">',
      '    "Text 9"',
      '  <input id="id-3" type="text" placeholder="Text 10">',
    ],
    auction: sale,
    lineup: ['<div>', '  <ol>', ...deeper(deeper(waiting.flatMap(waits))), '  <button type="button" disabled="">', '    "Text 12"'],
  };
}

const inLine = ['b', 'em', 'i', 'label', 'span'];
/** What a part becomes when it is remade: its texts, one level deeper, in elements that say nothing. */
export const remade = (part: Rows): Rows => [
  '<div>',
  ...deeper(part.filter((row) => !/^ *<(input|video)/.test(row)).map((row) => row.replace(/^( *)<([a-z0-9]+).*>$/, (_, step: string, name: string) => `${step}<${inLine.includes(name) ? 'span' : 'div'}>`))),
];

/** The whole page, of its parts. */
export function pageWith({ head, video, chat, auction, lineup }: ReturnType<typeof partsWith>): string {
  return [
    '<html dir="ltr">',
    '  <head>',
    '    <title>',
    '      "Text 1"',
    '  <body>',
    '    <nav>',
    '      <a href="https://example.invalid/" aria-describedby="id-1">',
    '        "Text 2"',
    '      <svg>',
    '    <p>',
    ...deeper(deeper(deeper(head))),
    '    <main>',
    ...deeper(deeper(deeper([...video, ...chat, ...auction, ...lineup]))),
    '  <div hidden="">',
  ].join('\n');
}

/**
 * The whole page as the browser has it, a line for each element and each
 * text, which is in quotes, one step in for each level. Left out is what
 * the fake may add, and nothing else: its script and its style, and on
 * each element one class name. An element with none, or with more, says
 * so.
 */
export function readPage(page: Page): Promise<string> {
  return page.evaluate(() => {
    const rows: string[] = [];
    const walk = (node: Node, depth: number): void => {
      if (node instanceof Element) {
        if (node.matches('head > script[src^="https://www.whatnot.com/"], head > link[rel="stylesheet"]')) return;
        const attributes = [...node.attributes].filter(({ name }) => name !== 'class').map(({ name, value }) => ` ${name}="${/^x[0-9a-z]+$/.test(value) ? '(made up)' : value}"`);
        const classes = node.hasAttribute('data-by-hand') || node.closest('[data-by-hand]') || node.classList.length === 1 ? '' : ` (${String(node.classList.length)} class names)`;
        rows.push(`${'  '.repeat(depth)}<${node.localName}${attributes.join('')}${classes}>`);
        for (const child of node.childNodes) walk(child, depth + 1);
      } else {
        rows.push('  '.repeat(depth) + (node instanceof Text ? `"${node.data}"` : `(${node.nodeName})`));
      }
    };
    walk(document.documentElement, 0);
    return rows.join('\n');
  });
}

/** Which of the page's `video` elements play. */
export function playing(page: Page): Promise<boolean[]> {
  return page.locator('video').evaluateAll((all) => all.map((video) => video instanceof HTMLVideoElement && !video.paused && video.videoWidth > 0 && video.currentTime > 0));
}
