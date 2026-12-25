// The list of the chat's lines: what of them shows, how many joins were
// left out, and how many lines came while the seller read.
import type { Life } from '@/lifecycle';
import type { Line } from '@/page-chat';
import type { Drawn } from './draw';
import { openFoot } from './foot';
import { cut, type Held } from './held';
import { hiddenJoins, newLines } from './words';

const MOST = 1000;
// While the seller reads, so that no line goes from under their eyes.
const MOST_READING = 5000;

export type Lines = {
  /** Begins anew with these. */
  begin(lines: readonly Line[]): void;
  /** Adds these at the end. */
  add(lines: readonly Line[]): void;
  /** Shows the joins among the others, or leaves them out. */
  showJoins(on: boolean): void;
};

export function openLines(life: Life, { count, list, jump, empty, rowOf }: Drawn): Lines {
  let held: Held[] = [];
  let begun = false;
  let joinsShow = false;
  // Every join since the chat began, held or not.
  let joins = 0;
  // What came since the seller scrolled back.
  let since = { words: 0, joins: 0 };

  const rows = () => held.flatMap(({ row }) => row ?? []);

  function tellCounts(): void {
    count.textContent = joinsShow ? '' : hiddenJoins(joins);
    jump.textContent = newLines(since.words + (joinsShow ? since.joins : 0));
  }

  function cutTo(most: number): void {
    const { kept, gone } = cut(held, most);
    held = kept;
    for (const { row } of gone) row?.remove();
  }

  /** Has the list hold a row for each line that shows, and no other. A row that stands is not touched. */
  function drawRows(): void {
    // Those to be put in together, before the next that stands.
    let fresh: HTMLElement[] = [];
    for (const one of held) {
      if (one.line.kind === 'join' && !joinsShow) {
        one.row?.remove();
        delete one.row;
      } else if (one.row === undefined) {
        one.row = rowOf(one.line);
        fresh.push(one.row);
      } else if (fresh.length > 0) {
        one.row.before(...fresh);
        fresh = [];
      }
    }
    list.append(...fresh);
    if (!begun || held.some(({ row }) => row !== undefined)) empty.remove();
    else list.append(empty);
  }

  const foot = openFoot(life, {
    list,
    rows,
    turned(reading) {
      since = { words: 0, joins: 0 };
      tellCounts();
      if (!reading) {
        // The button goes, and the focus is not to go with it.
        if ((jump.getRootNode() as ShadowRoot).activeElement === jump) list.focus({ preventScroll: true });
        cutTo(MOST);
      }
      jump.hidden = !reading;
    },
  });
  life.listen(jump, 'click', () => {
    foot.follow();
    list.focus({ preventScroll: true });
  });
  tellCounts();

  function put(lines: readonly Line[], anew: boolean): void {
    foot.draw(() => {
      if (anew) {
        for (const { row } of held) row?.remove();
        held = [];
        joins = 0;
        begun = true;
      }
      const more = lines.filter(({ kind }) => kind === 'join').length;
      joins += more;
      since = { words: since.words + lines.length - more, joins: since.joins + more };
      held.push(...lines.map((line) => ({ line })));
      cutTo(foot.reading ? MOST_READING : MOST);
      drawRows();
    });
    tellCounts();
  }

  return {
    begin(lines) {
      foot.follow();
      put(lines, true);
    },
    add(lines) {
      put(lines, false);
    },
    showJoins(on) {
      joinsShow = on;
      foot.draw(drawRows);
      tellCounts();
    },
  };
}
