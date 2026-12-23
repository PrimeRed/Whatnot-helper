// All the needs there are: when they are looked for, and who is told
// how things stand. It runs from the first need to the end of the last.
import { type Life, start, type Stop } from '@/lifecycle';
import type { PageEvent } from '@/types';
import { type Need, openNeed } from './need';
import { lineFor, type Part, PARTS } from './parts';
import type { Fits, Places } from './places';

/** The parts that are off, in the list's order, and the line that says so. */
export type Health = PageEvent<'health', { off: readonly Part[]; line: string }>;

const LOOK_EVERY_MS = 1000;

const nothing: Stop = () => undefined;

const needs = new Set<Need>();
const listeners = new Set<() => void>();

// The watch: one observer and one timer for every need, in a life of
// their own, since any need may end before the others.
let stopWatch: Stop | undefined;
let lookLater: () => void = nothing;
let lookedAt = 0;

function openWatch(): void {
  stopWatch ??= start(
    (life) => {
      let timer: Stop = nothing;
      // Counted from the last look, whatever set that off.
      lookLater = () => {
        timer();
        lookedAt = performance.now();
        timer = life.after(LOOK_EVERY_MS, () => {
          lookAtAll();
          tell();
        });
      };
      life.watch(document, { childList: true, subtree: true }, hearPage);
      lookLater();
    },
    // One place, wherever the page moves: each need ends with its own life.
    () => 'page',
  );
}

function closeWatch(): void {
  stopWatch?.();
  stopWatch = undefined;
}

function lookAtAll(): void {
  lookLater();
  for (const one of [...needs]) one.look();
}

/** The page's word: elements were added or taken out. */
function hearPage(): void {
  // Chrome may slow the timer in a tab that is out of sight.
  if (performance.now() - lookedAt >= LOOK_EVERY_MS) lookAtAll();
  else for (const one of [...needs]) if (one.left) one.look();
  tell();
}

function tell(): void {
  for (const update of [...listeners]) update();
}

function partsOff(): readonly Part[] {
  const off = new Set([...needs].filter((one) => one.off).map((one) => one.part));
  return PARTS.filter((part) => off.has(part));
}

/**
 * Asks for the places that `find` gives, for as long as `life` lasts.
 * `each` is called with them once each is found once, and with a life
 * that ends when one is lost; and again when they are back.
 */
export function need<Name extends string>(
  life: Life,
  part: Part,
  find: (page: Document) => Fits<Name>,
  each: (places: Places<Name>, life: Life) => void,
): Stop {
  if (life.ended) return nothing;
  openWatch();
  const mine = openNeed(life, { part, find, each }, () => {
    lookAtAll();
    for (const one of [...needs]) one.giveUp();
    tell();
  });
  needs.add(mine);
  const leave = () => {
    if (!needs.delete(mine)) return;
    forget();
    mine.drop();
    if (needs.size === 0) closeWatch();
    tell();
  };
  const forget = life.atEnd(leave);
  mine.look();
  tell();
  return leave;
}

/** Looks for that part anew, then says whether it is whole. */
export function whole(part: Part): boolean {
  for (const one of [...needs]) if (one.part === part) one.look();
  tell();
  const its = [...needs].filter((one) => one.part === part);
  return its.length > 0 && its.every((one) => one.whole);
}

/** Hands `hear` how things stand: at once, and at each change. */
export function health(life: Life, hear: (event: Health) => void): Stop {
  if (life.ended) return nothing;
  let told: string | undefined;
  const update = () => {
    const off = partsOff();
    const line = lineFor(off);
    if (life.ended || !listeners.has(update) || line === told) return;
    told = line;
    try {
      hear({ kind: 'health', off, line });
    } catch (error) {
      // One listener's fault keeps the line from no other.
      reportError(error);
    }
  };
  listeners.add(update);
  const forget = life.atEnd(() => listeners.delete(update));
  update();
  return () => {
    listeners.delete(update);
    forget();
  };
}
