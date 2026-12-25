// The list of the open questions: what the seller's ticks and `Undo` do
// to it, and where the focus then goes.
import type { Life } from '@/lifecycle';
import type { Line } from '@/page-chat';
import { asks } from './asks';
import type { Drawn, Row } from './draw';
import { holdQuestions, type Question } from './held';
import { openCount } from './words';

const MOST = 500;

export type List = {
  /** Takes the lines that stand in the chat: a question held is not taken anew. */
  stand(lines: readonly Line[]): void;
  /** Takes the lines that came. */
  come(lines: readonly Line[]): void;
};

const questionsIn = (lines: readonly Line[]): Question[] => lines.flatMap((line) => (line.kind === 'say' && asks(line.text) ? [line] : []));

export function openList(life: Life, { whole, count, undo, list, empty, rowOf }: Drawn): List {
  const held = holdQuestions(MOST);
  const rows = new Map<Question, Row>();
  let begun = false;

  /** Has the list hold a row for each open question, and no other. A row that stands is not touched. */
  function draw(): void {
    const open = held.open();
    const now = new Set(open);
    for (const [question, { row }] of rows) {
      if (now.has(question)) continue;
      row.remove();
      rows.delete(question);
    }
    if (open.length > 0) empty.remove();
    // Those to be put in together, before the next that stands.
    let fresh: HTMLElement[] = [];
    for (const question of open) {
      const stands = rows.get(question);
      if (!stands) {
        const made = rowOf(question);
        rows.set(question, made);
        fresh.push(made.row);
      } else if (fresh.length > 0) {
        stands.row.before(...fresh);
        fresh = [];
      }
    }
    if (fresh.length > 0) list.append(...fresh);
    if (begun && open.length === 0) list.append(empty);
    const words = openCount(open.length);
    // Set only where it is another, so that nothing is said twice.
    if (count.textContent !== words) count.textContent = words;
    undo.hidden = !held.anyTicked;
  }

  const tickOf = (question: Question | undefined): HTMLButtonElement | undefined => question && rows.get(question)?.tick;

  function take(questions: readonly Question[]): void {
    const focus = (whole.getRootNode() as ShadowRoot).activeElement;
    const had = focus !== null && whole.contains(focus);
    for (const question of questions) held.ask(question);
    draw();
    // What had the focus is gone, and the focus is not to go with it.
    // It is no press of the seller's, so the list does not scroll.
    if (had && (!whole.contains(focus) || (focus === undo && undo.hidden))) tickOf(held.open()[0])?.focus({ preventScroll: true });
  }

  life.listen(list, 'click', ({ target }) => {
    const open = held.open();
    const at = open.findIndex((question) => tickOf(question) === target);
    const answered = open[at];
    if (!answered) return;
    held.tick(answered);
    draw();
    (tickOf(open[at + 1] ?? open[at - 1]) ?? undo).focus();
  });
  life.listen(undo, 'click', () => {
    const back = held.undo();
    draw();
    tickOf(back)?.focus();
  });
  // Enter held down presses again and again, and each press has the
  // next question under it.
  life.listen(whole, 'keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  return {
    stand(lines) {
      begun = true;
      // By what was held before them: one of them that goes for want of
      // room is not to come back by the next.
      take(questionsIn(lines).filter((question) => !held.has(question)));
    },
    come(lines) {
      take(questionsIn(lines));
    },
  };
}
