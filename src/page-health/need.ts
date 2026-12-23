// One need of a reader: seeking, whole or off, and the life its reader
// has while it is whole. When it looks is health.ts's to say.
import type { Life, Part as LifePart, Stop } from '@/lifecycle';
import type { Part } from './parts';
import { type Fits, foundOnce, type Places, samePlaces } from './places';

const OFF_AFTER_MS = 5000;
// Needs that were lost in one look, or set one after the other, go off
// together, as one change of the line.
const TOGETHER_MS = 50;

export type Need = {
  readonly part: Part;
  /** Whether its reader has its places, and a life for them. */
  readonly whole: boolean;
  /** Whether it has been seeking for five seconds on end. */
  readonly off: boolean;
  /** Whether it is whole, and one of its places has left the page. */
  readonly left: boolean;
  /** Runs the finder, and starts or stops the reader by what it finds. */
  look(): void;
  /** Calls it off, if it has been seeking for its five seconds. */
  giveUp(): void;
  /** Stops the reader for good. */
  drop(): void;
};

export type Asked<Name extends string> = {
  readonly part: Part;
  readonly find: (page: Document) => Fits<Name>;
  readonly each: (places: Places<Name>, life: Life) => void;
};

/** Opens a need that has yet to look. `late` is called once it has been seeking for five seconds. */
export function openNeed<Name extends string>(outer: Life, { part, find, each }: Asked<Name>, late: () => void): Need {
  let held: { readonly places: Places<Name>; readonly life: LifePart } | undefined;
  // What `each` threw at: it is not called for the same elements again.
  let refused: Places<Name> | undefined;
  let faulted = false;
  let off = false;
  let ending = false;
  let dropped = false;
  let since = performance.now();
  let wait: Stop = outer.after(OFF_AFTER_MS, late);

  const over = () => dropped || outer.ended;

  function seek(): Places<Name> | undefined {
    try {
      return foundOnce(find(document));
    } catch (error) {
      // Handed on once, not at each look while it stays unfound.
      if (!faulted) {
        faulted = true;
        reportError(error);
      }
      return undefined;
    }
  }

  // The reader's own `atEnd` may ask about its part: until the end is
  // whole, nothing is looked for, so that no two lives overlap.
  function end(life: LifePart): void {
    ending = true;
    life.end();
    ending = false;
  }

  function lose(): void {
    if (held === undefined) return;
    const { life } = held;
    held = undefined;
    wait();
    since = performance.now();
    wait = outer.after(OFF_AFTER_MS, late);
    end(life);
  }

  function give(places: Places<Name>): void {
    const life = outer.part();
    const mine = { places, life };
    held = mine;
    try {
      each(places, life);
    } catch (error) {
      refused = places;
      if (held === mine) held = undefined;
      end(life);
      reportError(error);
      return;
    }
    // The reader may have lost its place, or its need, by its own doing.
    if (held !== mine || over()) return;
    wait();
    refused = undefined;
    faulted = false;
    off = false;
  }

  return {
    part,
    get whole() {
      return held !== undefined && !held.life.ended;
    },
    get off() {
      return off;
    },
    get left() {
      return held !== undefined && Object.values<Element>(held.places).some((element) => !element.isConnected);
    },
    look() {
      if (ending || over()) return;
      const places = seek();
      if (places !== undefined && held !== undefined && samePlaces(places, held.places)) return;
      lose();
      if (places === undefined || over()) return;
      if (refused !== undefined && samePlaces(places, refused)) return;
      give(places);
    },
    giveUp() {
      if (held !== undefined || over()) return;
      if (performance.now() - since < OFF_AFTER_MS - TOGETHER_MS) return;
      wait();
      off = true;
    },
    drop() {
      dropped = true;
      wait();
      const last = held;
      held = undefined;
      last?.life.end();
    },
  };
}
