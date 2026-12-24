// When two things in a copy are alike: the same name, the same
// attributes, and inside them things that are alike, however many and in
// whatever order. What is made up in a copy counts for nothing.
import { type El, isElement, type Txt } from './tree';

const MADE_UP = /^(Text|Number|Money|Time) \d+$/;
const IDS = /^id-\d+(?: id-\d+)*$/;

/** An attribute's value as an outline has it: a made-up one without its number. */
export function plainValue(value: string): string {
  if (IDS.test(value)) return 'id';
  return MADE_UP.exec(value)?.[1] ?? value;
}

/** What an element is by itself, its inside left out: two that are the same so far have the same form. */
export function formOf({ name, attrs }: El): string {
  // Whichever kind the made-up value of a label is of counts for nothing too.
  const attributes = Object.entries(attrs).map(([attribute, value]) => `${attribute}=${MADE_UP.test(value) ? 'Text' : plainValue(value)}`);
  return [name, ...attributes.sort()].join('\n');
}

/** Gives two things the same key only where they are alike. */
export type KeyOf = (node: El | Txt) => number;

/** Keys that hold for all the trees that this one function is asked about. */
export function keys(): KeyOf {
  const known = new Map<string, number>();
  const kept = new WeakMap<El, number>();
  const numberOf = (form: string): number => {
    const number = known.get(form) ?? known.size;
    known.set(form, number);
    return number;
  };
  const keyOf: KeyOf = (node) => {
    if (!isElement(node)) return numberOf('a text');
    const before = kept.get(node);
    if (before !== undefined) return before;
    const inside = [...new Set(node.kids.map(keyOf))].sort((one, other) => one - other);
    const key = numberOf(JSON.stringify([formOf(node), inside]));
    kept.set(node, key);
    return key;
  };
  return keyOf;
}
