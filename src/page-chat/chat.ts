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
  /** What is to be told by a word of the page. A line that was taken out is let go of, also one that was put back at once. */
  after(changes: readonly MutationRecord[]): Change | undefined;
};

const elementsIn = (nodes: NodeList): Element[] => [...nodes].filter((node) => node instanceof Element);

export function linesIn(element: Element, numbers: Numbers): Lines {
  // Whether lines were given out that may stand still.
  let given = false;
  // The older ones that came back, and were given to nobody as new.
  const older = new WeakSet<Element>();

  const known = (line: Element): boolean => numbers.has(line) || older.has(line);

  const told = (kind: Change['kind'], lines: readonly Element[]): Change => {
    given = lines.length > 0;
    return { kind, lines: lines.map((line) => lineOf(line, numbers.of(line))) };
  };
  const all = () => told('stood', [...element.children]);

  function next(): Change | undefined {
    // From the end up to the last line that is known: what is above it
    // and was not given out is an older one that came back.
    const fresh: Element[] = [];
    let line = element.lastElementChild;
    while (line !== null && !known(line)) {
      fresh.push(line);
      line = line.previousElementSibling;
    }
    while (line !== null && !numbers.has(line)) line = line.previousElementSibling;
    if (line === null && given) return all();
    return fresh.length === 0 ? undefined : told('came', fresh.reverse());
  }

  return {
    all,
    next,
    after(changes) {
      // In the page's own order: a line put in above a known one is an
      // older one, also where that one is taken out right after.
      for (const { addedNodes, removedNodes, nextSibling } of changes) {
        for (const line of elementsIn(removedNodes)) {
          numbers.forget(line);
          older.delete(line);
        }
        if (nextSibling instanceof Element && known(nextSibling)) {
          for (const line of elementsIn(addedNodes)) older.add(line);
        }
      }
      return next();
    },
  };
}
