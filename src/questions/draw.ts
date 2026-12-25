// What is drawn in the place that `screen` gives, all of it made here
// and none of it read from Whatnot's page. What a stranger wrote goes in
// as text alone (D15).
import type { Question } from './held';
import { ANSWERED, CHAT_OFF, EMPTY, HEAD, LIST, openCount, TICK, UNDO } from './words';

/** A question's element in the list, and the button that ticks it. */
export type Row = { readonly row: HTMLElement; readonly tick: HTMLButtonElement };

export type Drawn = {
  /** All that was drawn, in one element. */
  readonly whole: HTMLElement;
  readonly count: HTMLElement;
  readonly undo: HTMLButtonElement;
  /** The line that says that the chat is off. */
  readonly off: HTMLElement;
  /** The box that scrolls, whose children are the rows. */
  readonly list: HTMLElement;
  readonly rowOf: (question: Question) => Row;
  /** What stands in the list while no question is open. */
  readonly empty: HTMLElement;
};

/** Draws the head and the list into the place, with nothing in the list. */
export function drawIn(place: HTMLElement): Drawn {
  const page = place.ownerDocument;

  function make<Name extends keyof HTMLElementTagNameMap>(name: Name, className: string, ...inside: (Node | string)[]): HTMLElementTagNameMap[Name] {
    const element = page.createElement(name);
    if (className !== '') element.className = className;
    element.append(...inside);
    return element;
  }
  function button(className: string, words: string): HTMLButtonElement {
    const element = make('button', className, words);
    element.type = 'button';
    return element;
  }

  const count = make('span', 'questions-count', openCount(0));
  // A screen reader says it when it next pauses.
  count.setAttribute('role', 'status');
  const undo = button('questions-undo', UNDO);
  undo.hidden = true;
  const off = make('p', 'questions-off', CHAT_OFF);
  off.hidden = true;
  const list = make('ul', 'questions-list');
  list.setAttribute('aria-label', LIST);

  const whole = make('div', 'questions-whole', make('div', 'questions-head', make('span', 'questions-name', HEAD), count, undo), off, list);
  place.append(whole);

  let made = 0;
  return {
    whole,
    count,
    undo,
    off,
    list,
    empty: make('li', 'questions-empty', EMPTY),
    rowOf({ who, text }) {
      // Each a run of its own: a sign in it that turns the direction of
      // writing reaches nothing beside it.
      const words = make('div', 'questions-words', make('bdi', 'questions-who', who), ' ', make('bdi', '', text));
      made += 1;
      words.id = `question-${String(made)}`;
      const tick = button('questions-tick', TICK);
      tick.setAttribute('aria-label', ANSWERED);
      tick.setAttribute('aria-describedby', words.id);
      return { row: make('li', 'questions-row', tick, words), tick };
    },
  };
}
