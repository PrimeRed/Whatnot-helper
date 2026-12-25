// Where the list stands: at its foot as lines come, or where the seller
// has scrolled to. docs/modules/quiet-chat.md, "Following and reading".
import type { Life, Stop } from '@/lifecycle';

const END_WITHIN_PX = 2;
/** How long after the last scroll it goes back to the newest by itself. */
const BACK_AFTER_MS = 120_000;

const nothing: Stop = () => undefined;

type Sight = { readonly rows: readonly HTMLElement[]; readonly first: number; readonly tops: readonly number[] };
const NOTHING_IN_SIGHT: Sight = { rows: [], first: 0, tops: [] };

export type Foot = {
  /** Whether the seller has scrolled away from the end. */
  readonly reading: boolean;
  /** Has `change` change what is in the list. The list then stands at its end, or while reading with the same line first in sight. */
  draw(change: () => void): void;
  /** Goes to the end, and stays there as lines come. */
  follow(): void;
};

export type Watched = {
  readonly list: HTMLElement;
  /** The lines' elements, from the top. */
  readonly rows: () => HTMLElement[];
  /** Called as reading begins, and as it ends, before the list goes to its end. */
  readonly turned: (reading: boolean) => void;
};

export function openFoot(life: Life, { list, rows, turned }: Watched): Foot {
  let reading = false;
  let goBack: Stop = nothing;
  // How the list stood after the last scroll, drawing or change of size:
  // any other place is a scroll of the seller's.
  let stood = { top: 0, wide: 0, high: 0 };
  // While reading: the rows, which of them was the first in sight, and
  // how far under the list's top each that was in sight began.
  let sight: Sight = NOTHING_IN_SIGHT;

  // On Whatnot's own screen the list has no box, and takes no scroll.
  const isAway = () => list.clientHeight === 0;
  const topOf = (row: HTMLElement) => row.getBoundingClientRect().top - list.getBoundingClientRect().top;

  function note(): void {
    stood = { top: list.scrollTop, wide: list.clientWidth, high: list.clientHeight };
    if (!reading) return;
    const all = rows();
    const { top, bottom } = list.getBoundingClientRect();
    // The first whose foot is under the list's top, by halves: there may
    // be thousands.
    let first = 0;
    for (let end = all.length; first < end; ) {
      const middle = (first + end) >> 1;
      if ((all[middle]?.getBoundingClientRect().bottom ?? top) > top) end = middle;
      else first = middle + 1;
    }
    const tops: number[] = [];
    for (let at = first; at < all.length; at += 1) {
      const from = all[at]?.getBoundingClientRect().top ?? bottom;
      if (from >= bottom) break;
      tops.push(from - top);
    }
    sight = { rows: all, first, tops };
  }

  /** The row that is to be first in sight, and how far under the list's top it is to begin. */
  function wanted(): { row: HTMLElement; top: number } | undefined {
    const at = sight.rows.findIndex((row, place) => place >= sight.first && row.isConnected);
    const stays = sight.rows[at];
    // One that was not in sight comes to the top, in the stead of all
    // those that were and are gone.
    if (stays) return { row: stays, top: sight.tops[at - sight.first] ?? 0 };
    // None from there on is left: the one that came after those above.
    const now = rows();
    const above = sight.rows.slice(0, sight.first).filter((row) => row.isConnected).length;
    const row = now[Math.min(above, now.length - 1)];
    return row && { row, top: 0 };
  }

  /** Puts the list where its state has it, after a drawing or a change of its size. */
  function settle(): void {
    if (isAway()) return;
    if (reading) {
      const first = wanted();
      const moved = first ? topOf(first.row) - first.top : 0;
      // Set only where it has to be: that would stop a wheel's scroll
      // that is still under way.
      if (moved !== 0) list.scrollTop += moved;
    } else {
      list.scrollTop = list.scrollHeight;
    }
    note();
  }

  function begin(): void {
    if (!reading) {
      reading = true;
      turned(true);
    }
    note();
    goBack();
    goBack = life.after(BACK_AFTER_MS, follow);
  }

  function follow(): void {
    goBack();
    if (reading) {
      reading = false;
      sight = NOTHING_IN_SIGHT;
      turned(false);
    }
    settle();
  }

  /** Looks where the list stands, for a scroll of the seller's. */
  function look(): void {
    if (isAway()) return;
    // A change of its size may move it before word of that has come.
    if (list.clientWidth !== stood.wide || list.clientHeight !== stood.high) {
      settle();
      return;
    }
    if (Math.abs(list.scrollTop - stood.top) < 1) return;
    if (list.scrollHeight - list.clientHeight - list.scrollTop > END_WITHIN_PX) begin();
    // Where it follows already it is left alone: put back at the end, a
    // slow scroll would be undone at each of its small steps.
    else if (reading) follow();
  }

  life.listen(list, 'scroll', look, { passive: true });
  life.sized(list, settle);

  return {
    get reading() {
      return reading;
    },
    draw(change) {
      // The word of a scroll comes a frame late.
      look();
      change();
      settle();
    },
    follow,
  };
}
