// The make: what the fake draws Whatnot's page from, as data, taken
// from the owner's copies by a map.
import type { Result } from '@/types';
import { type Kind, kinds, type Map, type Place, places, type Shape } from './map';
import type { Saved } from './read';
import { type El, elementAt, type Find, isElement, type Spot } from './tree';

export type { Kind, Place } from './map';
/** A tree, and in it the spot of each place or word. */
export type Piece = { tree: El; spots: Record<string, Spot> };
export type Make = {
  /** The name of the copy that the page is of. */
  copy: string;
  page: Piece;
  pieces: Partial<Record<Kind, Piece>>;
  /** The older copy that a piece is from, where the latest does not show its kind. */
  from: Partial<Record<Kind, string>>;
  /** The kinds that no copy shows. */
  lacks: Kind[];
};

/** The copy with the latest top, and of two of one minute the one whose name sorts last, first. */
export const latestFirst = (copies: readonly Saved[]): Saved[] =>
  [...copies].sort((one, other) => (`${one.made} ${one.name}` < `${other.made} ${other.name}` ? 1 : -1));

/** With no copy at all, the first place is found in none. */
export function make(copies: readonly Saved[], map: Map): Result<Make, { kind: 'not-once'; place: Place; found: number }> {
  const [latest, ...older] = latestFirst(copies);
  if (!latest) return { ok: false, reason: { kind: 'not-once', place: places[0], found: 0 } };
  const spots: Record<string, Spot> = {};
  for (const place of places) {
    const found = map.places[place]?.(latest.root);
    if (!found) continue;
    const [spot] = found;
    if (!spot || found.length > 1) return { ok: false, reason: { kind: 'not-once', place, found: found.length } };
    spots[place] = spot;
  }

  const made: Make = { copy: latest.name, page: { tree: emptied(latest.root, [spots.lines, spots.waiting]), spots }, pieces: {}, from: {}, lacks: [] };
  for (const kind of kinds) {
    const shown = exampleIn([latest, ...older], kind, map);
    if (!shown) {
      made.lacks.push(kind);
      continue;
    }
    made.pieces[kind] = shown.piece;
    if (shown.copy !== latest) made.from[kind] = shown.copy.name;
  }
  return { ok: true, value: made };
}

/** Where in a copy the examples of a kind stand: the element itself, or what is in it. */
const homes: Readonly<Record<Kind, 'lines' | 'waiting' | 'auction'>> = {
  say: 'lines',
  join: 'lines',
  notice: 'lines',
  product: 'waiting',
  selling: 'auction',
  sold: 'auction',
  unsold: 'auction',
  idle: 'auction',
};

function exampleIn(copies: readonly Saved[], kind: Kind, map: Map): { copy: Saved; piece: Piece } | undefined {
  const shape = map.kinds[kind];
  if (!shape) return undefined;
  for (const copy of copies) {
    const home = once(map.places[homes[kind]], copy.root);
    const element = home && elementAt(copy.root, home.way);
    if (!element) continue;
    for (const example of homes[kind] === 'auction' ? [element] : element.kids.filter(isElement)) {
      const piece = pieceOf(example, shape);
      if (piece) return { copy, piece };
    }
  }
  return undefined;
}

/** An example with a spot for each of its kind's words, or nothing where it is none. */
function pieceOf(example: El, { fits, words }: Shape): Piece | undefined {
  if (!fits(example)) return undefined;
  const spots: Record<string, Spot> = {};
  for (const [word, find] of Object.entries(words)) {
    const spot = once(find, example);
    if (!spot) return undefined;
    spots[word] = spot;
  }
  return { tree: example, spots };
}

/** The one spot that fits, or nothing where none or more do. */
export function once(find: Find, tree: El): Spot | undefined {
  const [spot, another] = find(tree);
  return another ? undefined : spot;
}

/** The tree with nothing inside the elements at those spots. */
function emptied(tree: El, spots: readonly (Spot | undefined)[]): El {
  const ways = new Set(spots.map((spot) => spot?.way.join()));
  const again = (element: El, way: readonly number[]): El => ({
    ...element,
    kids: ways.has(way.join()) ? [] : element.kids.map((kid, at) => (isElement(kid) ? again(kid, [...way, at]) : kid)),
  });
  return again(tree, []);
}
