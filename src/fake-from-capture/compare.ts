// What changed in structure between two copies: each place where their
// outlines part, once, at the highest element where they do (L1).
import { keys } from './alike';
import { type Fold, type Outline, outlineOf } from './outline';
import type { El } from './tree';

export type Difference = {
  what: 'new' | 'gone' | 'changed' | 'deeper' | 'shallower';
  /** Its opening as the outline has it, or `a text`. */
  thing: string;
  /** What it is now, for `changed`; what is around it now, for `deeper`; what was around it, for `shallower`. */
  now?: string;
  /** How many elements of the outline are inside it. */
  inside: number;
  /** The names from the root down to it, or to what holds the text. */
  way: string[];
  /** Its line in the later outline, or in the earlier one for `gone`. */
  line: number;
};

export function compare(earlier: El, later: El): Difference[] {
  const keyOf = keys();
  return compareOutlines(outlineOf(earlier, keyOf), outlineOf(later, keyOf));
}

/** Compares two outlines whose keys are of one `keyOf`. */
export function compareOutlines(earlier: Outline, later: Outline): Difference[] {
  if (earlier.top.key === later.top.key) return [];
  return parting().ofElements(earlier.top, later.top).found.map(({ what, things, now }) => {
    // What changed stands in the later outline as what it is now.
    const at = what === 'changed' ? now : things[0];
    if (!at) throw new Error('A difference is of something.');
    const seat = (what === 'gone' ? earlier : later).seatOf(at);
    return {
      what,
      thing: things.map(nameOf).join(' and '),
      ...(now && { now: nameOf(now) }),
      inside: things.reduce((sum, thing) => sum + elementsIn(thing), 0),
      way: [...seat.way],
      line: seat.line,
    };
  }).sort((one, other) => one.line - other.line);
}

type Found = { readonly what: Difference['what']; readonly things: readonly Fold[]; readonly now?: Fold };
/** What parts two things, and how much of them it is. */
type Parted = { readonly cost: number; readonly found: readonly Found[] };
/** A way to see some of the earlier and some of the later as the same, changed. */
type Match = { readonly earlier: readonly Fold[]; readonly later: readonly Fold[]; readonly parted: Parted; readonly saves: number };

const nameOf = ({ opening }: Fold): string => (opening === undefined ? 'a text' : `<${opening}>`);
const elementsIn = ({ kids }: Fold): number => kids.reduce((sum, kid) => sum + (kid.opening === undefined ? 0 : 1 + elementsIn(kid)), 0);
const isAmong = (all: readonly Fold[]) => {
  const known = new Set(all.map(({ key }) => key));
  return ({ key }: Fold): boolean => known.has(key);
};

/** What is seen of folds is kept, for as long as one comparison takes. */
function parting() {
  const weights = new Map<Fold, number>();
  const weigh = (fold: Fold): number => {
    const weight = weights.get(fold) ?? 1 + weighAll(fold.kids);
    weights.set(fold, weight);
    return weight;
  };
  const weighAll = (folds: readonly Fold[]): number => folds.reduce((sum, fold) => sum + weigh(fold), 0);

  const under = new Map<Fold, ReadonlySet<number>>();
  const keysUnder = (fold: Fold): ReadonlySet<number> => {
    const found = under.get(fold) ?? new Set(fold.kids.flatMap((kid) => [kid.key, ...keysUnder(kid)]));
    under.set(fold, found);
    return found;
  };

  const kept = new Map<Fold, Map<Fold, Parted>>();
  const ofElements = (one: Fold, other: Fold): Parted => {
    const before = kept.get(one)?.get(other);
    if (before) return before;
    const inside = among(one.kids, other.kids);
    const parted = one.form === other.form ? inside : { cost: inside.cost + 1, found: [{ what: 'changed' as const, things: [one], now: other }, ...inside.found] };
    kept.set(one, (kept.get(one) ?? new Map<Fold, Parted>()).set(other, parted));
    return parted;
  };

  /** Whether two things are one, seen again: alike, or the same by themselves with little changed inside. */
  const isAgain = (one: Fold, other: Fold): boolean =>
    one.key === other.key || (one.form !== undefined && one.form === other.form && near(ofElements(one, other), weigh(one) + weigh(other)));

  /** The things of `all` that stand inside a fold: right under it, or else deeper down. */
  const insideOf = (fold: Fold, all: readonly Fold[], isOne: (thing: Fold, kid: Fold) => boolean): readonly Fold[] => {
    const direct = all.filter((thing) => fold.kids.some((kid) => isOne(thing, kid)));
    return direct.length > 0 ? direct : all.filter(({ key }) => keysUnder(fold).has(key));
  };

  // One difference, or a third of the two left as it was: else it is
  // another thing, and says more as one gone and one new.
  const near = ({ cost, found }: Parted, weight: number): boolean => found.length <= 1 || cost <= weight * 2 / 3;
  // What a page has one of is the same thing, however much in it changed.
  const isLasting = (one: Fold, other: Fold): boolean => one.form === other.form && ['head', 'body'].includes(one.opening ?? '');

  const matchesOf = (gone: readonly Fold[], come: readonly Fold[]): Match[] => {
    const matches: Match[] = [];
    const offer = (earlier: readonly Fold[], later: readonly Fold[], parted: Parted, sure = false) => {
      const weight = weighAll(earlier) + weighAll(later);
      const saves = weight - parted.cost;
      if (sure || (saves > 0 && near(parted, weight))) matches.push({ earlier, later, parted, saves });
    };
    for (const one of gone) {
      for (const other of come) {
        if (one.opening !== undefined && other.opening !== undefined) offer([one], [other], ofElements(one, other), isLasting(one, other));
      }
      const left = insideOf(one, come, (thing, kid) => isAgain(kid, thing));
      if (left.length > 0) {
        const { cost, found } = among(one.kids, left);
        offer([one], left, { cost: cost + 1, found: [{ what: 'shallower', things: left, now: one }, ...found] });
      }
    }
    for (const other of come) {
      const wrapped = insideOf(other, gone, isAgain);
      if (wrapped.length === 0) continue;
      const { cost, found } = among(wrapped, other.kids);
      const things = other.kids.filter((kid) => wrapped.some((thing) => isAgain(thing, kid)));
      offer(wrapped, [other], { cost: cost + 1, found: [{ what: 'deeper', things: things.length > 0 ? things : other.kids, now: other }, ...found] });
    }
    return matches.sort((one, other) => other.saves - one.saves);
  };

  /** What parts the things inside one element from those inside another. */
  const among = (earlier: readonly Fold[], later: readonly Fold[]): Parted => {
    const [isLater, isEarlier] = [isAmong(later), isAmong(earlier)];
    const gone = earlier.filter((fold) => !isLater(fold));
    const come = later.filter((fold) => !isEarlier(fold));
    const found: Found[] = [];
    let cost = 0;
    const settled = new Set<Fold>();
    if (gone.length > 0 && come.length > 0) {
      for (const match of matchesOf(gone, come)) {
        const both = [...match.earlier, ...match.later];
        if (both.some((fold) => settled.has(fold))) continue;
        for (const fold of both) settled.add(fold);
        found.push(...match.parted.found);
        cost += match.parted.cost;
      }
    }
    for (const [what, all] of [['new', come], ['gone', gone]] as const) {
      for (const fold of all) {
        if (settled.has(fold)) continue;
        found.push({ what, things: [fold] });
        cost += weigh(fold);
      }
    }
    return { cost, found };
  };

  return { ofElements };
}
