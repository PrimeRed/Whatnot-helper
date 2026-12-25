// What is drawn in the place that `screen` gives, all of it made here
// and none of it read from Whatnot's page. What a stranger wrote goes in
// as text alone (D15).
import type { Line } from '@/page-chat';
import { CHAT_OFF, EMPTY, JOINED, LIST, SHOW_JOINS } from './words';

export type Drawn = {
  /** The switch, which shows the joins while it is on. */
  readonly joins: HTMLInputElement;
  readonly count: HTMLElement;
  /** The line that says that the chat is off. */
  readonly off: HTMLElement;
  /** The box that scrolls, whose children are the lines. */
  readonly list: HTMLElement;
  /** The button over the list's foot. */
  readonly jump: HTMLButtonElement;
  /** Makes a line's element. */
  readonly rowOf: (line: Line) => HTMLElement;
  /** What stands in the list while no line shows. */
  readonly empty: HTMLElement;
};

/** Draws the head, the list and the button into the place, with nothing in the list. */
export function drawIn(place: HTMLElement): Drawn {
  const page = place.ownerDocument;

  function make<Name extends keyof HTMLElementTagNameMap>(name: Name, className: string, ...inside: (Node | string)[]): HTMLElementTagNameMap[Name] {
    const element = page.createElement(name);
    if (className !== '') element.className = className;
    element.append(...inside);
    return element;
  }
  // Each a run of its own: a sign in it that turns the direction of
  // writing reaches nothing beside it.
  const who = (name: string) => make('bdi', 'chat-who', name);
  const words = (text: string) => make('bdi', '', text);

  const joins = make('input', 'chat-switch');
  joins.type = 'checkbox';
  joins.setAttribute('role', 'switch');
  const count = make('span', 'chat-count');
  const off = make('p', 'chat-off', CHAT_OFF);
  off.hidden = true;

  const list = make('div', 'chat-list');
  // A log: a screen reader says what comes into it when it next pauses.
  list.setAttribute('role', 'log');
  list.setAttribute('aria-label', LIST);
  // The keys scroll it once it has the focus (D18).
  list.tabIndex = 0;
  const jump = make('button', 'chat-jump');
  jump.type = 'button';
  jump.hidden = true;

  place.append(
    make('div', 'chat-whole', make('div', 'chat-head', make('label', 'chat-label', joins, SHOW_JOINS), count), off, make('div', 'chat-lines', list, jump)),
  );

  return {
    joins,
    count,
    off,
    list,
    jump,
    empty: make('div', 'chat-line chat-dim', EMPTY),
    rowOf(line) {
      switch (line.kind) {
        case 'say':
          return make('div', 'chat-line', who(line.who), ' ', words(line.text));
        case 'notice':
          return make('div', 'chat-line chat-dim', words(line.text));
        case 'join':
          return make('div', 'chat-line chat-dim', words(line.who), ` ${JOINED}`);
      }
    },
  };
}
