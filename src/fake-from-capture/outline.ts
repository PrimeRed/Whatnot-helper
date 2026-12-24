// The outline of a copy: its tree with what is alike folded into one,
// as lines in the copy's own form. A builder reads a copy by it.
import { formOf, keys, type KeyOf, plainValue } from './alike';
import { type El, isElement, type Txt } from './tree';

/** Things that are alike and inside one element, or inside elements that are alike. */
export type Fold = {
  readonly key: number;
  /** All that it stands for, the first in the page first. */
  readonly of: readonly (El | Txt)[];
  /** How many there are in one place: the fewest, and the most. */
  readonly times: readonly [number, number];
  /** An element's opening, with no brackets. A text has none. */
  readonly opening?: string;
  /** What the element is by itself, in which nothing made up counts. */
  readonly form?: string;
  readonly kids: readonly Fold[];
};

/** Where a fold stands in the outline. */
export type Seat = { readonly line: number; readonly last: number; readonly way: readonly string[] };

export type Outline = {
  readonly top: Fold;
  readonly lines: readonly string[];
  seatOf(fold: Fold): Seat;
  /** The fold that a thing of the copy went into. */
  foldOf(node: El | Txt): Fold | undefined;
};

/** The outline as lines. */
export const outline = (root: El): string[] => [...outlineOf(root).lines];

// What HTML never closes, which a copy writes as `<br/>`.
const NEVER_CLOSED = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));

/** Two outlines that are to be compared take their keys from one `keyOf`. `notes` are put at the lines of what they are about. */
export function outlineOf(root: El, keyOf: KeyOf = keys(), notes: ReadonlyMap<El | Txt, readonly string[]> = new Map()): Outline {
  const folds = new Map<El | Txt, Fold>();
  const seats = new Map<Fold, Seat>();
  const lines: string[] = [];

  const fold = (of: readonly (El | Txt)[], times: Fold['times']): Fold => {
    const groups = new Map<number, { of: (El | Txt)[]; least: number; most: number }>();
    const holders = of.filter(isElement);
    for (const { kids } of holders) {
      const here = new Map<number, number>();
      for (const kid of kids) {
        const key = keyOf(kid);
        const group = groups.get(key) ?? { of: [], least: Infinity, most: 0 };
        groups.set(key, group);
        group.of.push(kid);
        here.set(key, (here.get(key) ?? 0) + 1);
      }
      for (const [key, count] of here) {
        const group = groups.get(key);
        if (group) Object.assign(group, { least: Math.min(group.least, count), most: Math.max(group.most, count) });
      }
    }
    const [first] = holders;
    const made: Fold = {
      key: of[0] ? keyOf(of[0]) : -1,
      of,
      times,
      ...(first && { opening: openingOf(first, holders), form: formOf(first) }),
      kids: [...groups.values()].map((group) => fold(group.of, [group.least, group.most])),
    };
    for (const node of of) folds.set(node, made);
    return made;
  };

  const write = (made: Fold, above: readonly string[]): void => {
    const indent = ' '.repeat(above.length);
    const [least, most] = made.times;
    const times = most === 1 ? '' : ` x${least === most ? '' : `${String(least)}-`}${String(most)}`;
    const named = made.of.flatMap((node) => notes.get(node) ?? []);
    const note = `${times}${named.length > 0 ? `  <- ${named.join(', ')}` : ''}`;
    const line = lines.length + 1;
    if (made.opening === undefined) {
      lines.push(`${indent}${[...new Set(made.of.map((node) => ('text' in node ? node.text : '')))].join('|')}${note}`);
      seats.set(made, { line, last: line, way: above });
      return;
    }
    const name = made.opening.split(' ', 1)[0] ?? '';
    const way = [...above, name];
    if (made.kids.length === 0) {
      lines.push(`${indent}<${made.opening}${NEVER_CLOSED.has(name) ? '/>' : `></${name}>`}${note}`);
    } else {
      lines.push(`${indent}<${made.opening}>${note}`);
      for (const kid of made.kids) write(kid, way);
      lines.push(`${indent}</${name}>`);
    }
    seats.set(made, { line, last: lines.length, way });
  };

  const top = fold([root], [1, 1]);
  write(top, []);
  return {
    top,
    lines,
    seatOf(made) {
      const seat = seats.get(made);
      if (!seat) throw new Error('This fold is of another outline.');
      return seat;
    },
    foldOf: (node) => folds.get(node),
  };
}

/** An opening for all that are alike: a made-up value as the kinds seen. */
function openingOf(first: El, all: readonly El[]): string {
  const attributes = Object.keys(first.attrs).map((name) => ` ${name}="${[...new Set(all.map(({ attrs }) => plainValue(attrs[name] ?? '')))].join('|')}"`);
  return `${first.name}${attributes.join('')}`;
}
