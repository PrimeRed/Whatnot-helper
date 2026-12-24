// Reads a saved copy back, by the form that `page-capture` gives it: a
// top, then a thing to a line, one space to a level.
import type { Took } from '@/page-capture';
import type { Result } from '@/types';
import type { El, Txt } from './tree';

export type Saved = {
  /** The file's name. */
  name: string;
  /** The top's day and time, as `2026-12-22 18:45`. */
  made: string;
  version: string;
  took: Took;
  root: El;
};

const TOP = new RegExp(
  [
    '^<!--',
    "A copy of Whatnot's seller page: its structure, and nothing real\\.",
    'Made by Whatnot-helper (?<version>\\S+) on (?<day>\\d{4}-\\d\\d-\\d\\d) at (?<time>\\d\\d:\\d\\d), in your own',
    'browser\\. It was sent nowhere\\.',
    '',
    'Taken out before this file was written:',
    '- Texts, (?<texts>\\d+): every name, message, price and title\\. Each now reads',
    '  Text, Number, Money or Time, and a number of its own\\.',
    '- Addresses, (?<addresses>\\d+): a link now leads to https://example\\.invalid/',
    '- Scripts, (?<scripts>\\d+)\\.',
    '- Pictures and videos, (?<pictures>\\d+): the place of each is kept, empty\\.',
    '- Ids, (?<ids>\\d+): where the page points to one, a made-up id stands\\.',
    "- Other names and values of Whatnot's own code, (?<others>\\d+): class names,",
    '  styles and the like\\.',
    '(?:- Not read, (?<unread>\\d+): the inside of each frame and walled-off part\\.\n)?-->(?:\n|$)',
  ].join('\n'),
);
const TEXT = /^(Text|Number|Money|Time) (\d+)$/;
const OPENING = /^<([a-z][a-z0-9-]*)((?: [a-z][a-z-]*="[^"]*")*)(?:(\/)>|>(?:<\/([a-z0-9-]+)>)?)$/;
const ATTRIBUTE = / ([a-z][a-z-]*)="([^"]*)"/g;

export function read(name: string, text: string): Result<Saved, { kind: 'no-top' } | { kind: 'bad-line'; line: number }> {
  const top = TOP.exec(text);
  if (!top) return { ok: false, reason: { kind: 'no-top' } };
  const said = top.groups ?? {};
  const lines = text.slice(top[0].length).replace(/\n$/, '').split('\n');
  const root = treeOf(lines);
  if (typeof root === 'number') return { ok: false, reason: { kind: 'bad-line', line: top[0].trimEnd().split('\n').length + root + 1 } };
  const count = (kind: keyof Took) => Number(said[kind] ?? 0);
  const took: Took = {
    texts: count('texts'),
    addresses: count('addresses'),
    scripts: count('scripts'),
    pictures: count('pictures'),
    ids: count('ids'),
    others: count('others'),
    unread: count('unread'),
  };
  return { ok: true, value: { name, made: `${said.day ?? ''} ${said.time ?? ''}`, version: said.version ?? '', took, root } };
}

/** The tree of the lines, or which of them, from 0, is out of form. */
function treeOf(lines: readonly string[]): El | number {
  let root: El | undefined;
  const open: El[] = [];
  for (const [at, line] of lines.entries()) {
    const bare = line.trimStart();
    const depth = line.length - bare.length;
    const inside = open.at(-1);
    if (inside && inside.kids.length > 0 && depth === open.length - 1 && bare === `</${inside.name}>`) {
      open.pop();
      continue;
    }
    // A thing stands inside the element open last, and only the top one in none.
    if (depth !== open.length || (root && !inside)) return at;
    const thing = thingOf(bare);
    if (!thing) return at;
    if ('text' in thing) {
      if (!inside) return at;
      inside.kids.push(thing);
      continue;
    }
    inside?.kids.push(thing.element);
    root ??= thing.element;
    if (!thing.whole) open.push(thing.element);
  }
  return root && open.length === 0 ? root : lines.length;
}

function thingOf(bare: string): Txt | { element: El; whole: boolean } | undefined {
  const text = TEXT.exec(bare);
  if (text) return { text: text[1] as Txt['text'], n: Number(text[2]) };
  const [, name, attributes, closed, closing] = OPENING.exec(bare) ?? [];
  if (name === undefined || (closing !== undefined && closing !== name)) return undefined;
  const attrs: Record<string, string> = {};
  for (const [, attribute = '', value = ''] of (attributes ?? '').matchAll(ATTRIBUTE)) attrs[attribute] = value;
  return { element: { name, attrs, kids: [] }, whole: closed !== undefined || closing !== undefined };
}
