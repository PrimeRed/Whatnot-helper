// What the command says of a take-up, and of two copies compared, for a
// builder to read.
import { keys } from './alike';
import { compareOutlines, type Difference } from './compare';
import { type Make, once, type Piece } from './make';
import { type Map, parts } from './map';
import { type Outline, outlineOf } from './outline';
import type { Saved } from './read';
import { type El, elementAt, nodeAt, sizeOf, type Spot } from './tree';

type Taken = { copy: Saved; made: Make };

/** The make until then, and the copy that it was of, where that is still there. */
type Before = { copy: Saved | undefined; made: Make };

/** A line for each later copy that did not give the page, so that none is left out in silence. */
export const passedOver = (passed: readonly Saved[]): string[] =>
  passed.map(({ name }) => `Passed over: ${name}, which is later. Another tab than the products' is open in it.`);

/** The report of a take-up. */
export function reportOf({ copy, made, passed = [], before }: Taken & { passed?: readonly Saved[]; before: Before | undefined }, map: Map): string[] {
  const [day, time] = copy.made.split(' ');
  const { unread } = copy.took;
  const listed = (what: string, all: readonly string[], between = ', ') => (all.length > 0 ? [`${what}: ${all.join(between)}.`] : []);
  const later = new Set(passed.map(({ name }) => name));
  const from = (isLater: boolean) => Object.entries(made.from).filter(([, name]) => later.has(name) === isLater).map(([kind, name]) => `${kind}, from ${name}`);
  return [
    `${copy.name}, made ${day ?? ''} at ${time ?? ''} by Whatnot-helper ${copy.version}: ${String(sizeOf(copy.root))} elements.`,
    ...passedOver(passed),
    ...(unread === 0 ? [] : [`Not read: ${unread === 1 ? '1 frame or walled-off part. What is inside it is' : `${String(unread)} frames or walled-off parts. What is inside them is`} in no copy.`]),
    ...against(before, copy, map),
    'Every place found.',
    ...listed('From an older copy', from(false), '; '),
    ...listed('From a later copy', from(true), '; '),
    ...listed('In no copy', made.lacks),
    ...(before ? [...listed('At another spot', movedIn(before.made.page, made.page)), ...listed('Another kind of text', otherTexts(before.made, made), '; ')] : []),
  ];
}

function against(before: Before | undefined, copy: Saved, map: Map): string[] {
  if (!before) return ['The first copy.'];
  if (!before.copy) return [`Against nothing: ${before.made.copy}, which the make was of, is not in captures/.`];
  return differencesOf(before.copy, copy, map, `Against ${before.copy.name}`);
}

/** The comparison of two copies. */
export const comparisonOf = (earlier: Saved, later: Saved, map: Map): string[] => {
  const both = `${later.name} against ${earlier.name}`;
  const [first = '', ...rest] = differencesOf(earlier, later, map, both);
  return first === SAME ? [`${both}.`, SAME] : [first, ...rest];
};

const SAME = 'The same structure.';

/** Each difference on a line of its own, under how many there are. */
function differencesOf(earlier: Saved, later: Saved, map: Map, title: string): string[] {
  const keyOf = keys();
  const [was, is] = [outlineOf(earlier.root, keyOf), outlineOf(later.root, keyOf)];
  const found = compareOutlines(was, is);
  if (found.length === 0) return [SAME];
  const [partsBefore, partsNow] = [partsOf(was, earlier.root, map), partsOf(is, later.root, map)];
  return [
    `${title}: ${String(found.length)} difference${found.length === 1 ? '' : 's'}.`,
    ...found.map((difference, at) => {
      const { what, line, way } = difference;
      const home = (what === 'gone' ? partsBefore : partsNow)(line);
      return `${String(at + 1)}. ${home ? `In the ${home}` : 'Elsewhere'}, ${what}: ${sayingOf(difference)}. At ${way.join(' > ')}, line ${String(line)} of the ${what === 'gone' ? 'earlier' : 'later'} outline.`;
    }),
  ];
}

function sayingOf({ what, thing, now = '', inside }: Difference): string {
  const whole = `${thing}${inside === 0 ? '' : ` with ${String(inside)} inside`}`;
  switch (what) {
    case 'new':
    case 'gone':
      return whole;
    case 'changed':
      return `${whole}, now ${now}`;
    case 'deeper':
      return `${whole}, now inside a new ${now}`;
    case 'shallower':
      return `${whole}, no longer inside ${now}`;
  }
}

/** Tells in which of the fake's parts a line of the outline lies: the smallest, where one part is in another. */
function partsOf(outline: Outline, root: El, map: Map): (line: number) => string | undefined {
  const found = parts.flatMap((part) => {
    const spot = once(map.places[part], root);
    const element = spot && elementAt(root, spot.way);
    const fold = element && outline.foldOf(element);
    return fold ? [{ part, ...outline.seatOf(fold) }] : [];
  });
  found.sort((one, other) => one.last - one.line - (other.last - other.line));
  return (at) => found.find(({ line, last }) => line <= at && at <= last)?.part;
}

const isAt = (spot: Spot): string => `${spot.way.join()} ${spot.label ?? ''}`;

/** The places whose spot is not that of the make before. */
const movedIn = (before: Piece, now: Piece): string[] =>
  Object.entries(now.spots).filter(([place, spot]) => {
    const was = before.spots[place];
    return !was || isAt(was) !== isAt(spot);
  }).map(([place]) => place);

/** The words whose text is of another kind than in the make before. */
function otherTexts(before: Make, now: Make): string[] {
  const others = (was: Piece | undefined, is: Piece, where: string) =>
    Object.entries(is.spots).flatMap(([word, spot]) => {
      const old = was?.spots[word];
      const [one, other] = [was && old ? textAt(was.tree, old) : undefined, textAt(is.tree, spot)];
      return one && other && one !== other ? [`${word}${where}: ${one} before, ${other} now`] : [];
    });
  return [others(before.page, now.page, ''), ...Object.entries(now.pieces).map(([kind, piece]) => others(before.pieces[kind as keyof Make['pieces']], piece, `, in ${kind}`))].flat();
}

/** The kind of the text or the label at a spot. An element has none. */
function textAt(tree: El, { way, label }: Spot): string | undefined {
  if (label !== undefined) return elementAt(tree, way)?.attrs[label]?.split(' ')[0];
  const node = nodeAt(tree, way);
  return node && 'text' in node ? node.text : undefined;
}
