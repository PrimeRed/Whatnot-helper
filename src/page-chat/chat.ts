// The lines in the chat's element: which of them are new, and the number
// that each bears. It keeps no word of them (D17).
import { type Line, lineOf } from './line';

/** What changed: new lines came, or the lines are told anew. */
export type Change = { readonly kind: 'stood' | 'came'; readonly lines: readonly Line[] };

/** Gives each line its number, the same one for as long as it stands. */
export type Numbers = {
  has(line: Element): boolean;
  of(line: Element): number;
  forget(line: Element): void;
};

export function countLines(): Numbers {
  const given = new WeakMap<Element, number>();
  let last = 0;
  return {
    has: (line) => given.has(line),
    of(line) {
      const known = given.get(line);
      if (known !== undefined) return known;
      last += 1;
      given.set(line, last);
      return last;
    },
    forget(line) {
      given.delete(line);
    },
  };
}

export type Lines = {
  /** Every line that stands, all of them given out from now on. */
  all(): Change;
  /** What is to be told since the last word, if anything. */
  next(): Change | undefined;
  /** Lets go of the lines that were taken out, also of one that was put back at once. */
  left(changes: readonly MutationRecord[]): void;
};

export function linesIn(element: Element, numbers: Numbers): Lines {
  // Whether lines were given out that may stand still.
  let given = false;

  const told = (kind: Change['kind'], lines: readonly Element[]): Change => {
    given = lines.length > 0;
    return { kind, lines: lines.map((line) => lineOf(line, numbers.of(line))) };
  };
  const all = () => told('stood', [...element.children]);

  return {
    all,
    next() {
      // From the end up to the last line given out: what is above it and
      // was not given out is an older one that came back.
      const fresh: Element[] = [];
      let line = element.lastElementChild;
      while (line !== null && !numbers.has(line)) {
        fresh.push(line);
        line = line.previousElementSibling;
      }
      if (line === null && given) return all();
      return fresh.length === 0 ? undefined : told('came', fresh.reverse());
    },
    left(changes) {
      for (const { removedNodes } of changes) {
        for (const node of removedNodes) if (node instanceof Element) numbers.forget(node);
      }
    },
  };
}
