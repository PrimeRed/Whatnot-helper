// What the tests of this module share: a stage with a life, the fake
// clock, the real `screen` and the errors of the script's own world, and
// stand-ins for the chat's reader, for the health of its parts and for
// the background part.
// It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import type { Chat, Line } from '@/page-chat';
import type { Health } from '@/page-health';
import { questions } from '@/questions';
import { fill, screen } from '@/screen';

// A test has these from here, and so with the stand-ins below in the
// place of what they import.
export { fill, questions, screen };

type Hearing<Event> = { life: Life; hear: (event: Event) => void };
const heard = vi.hoisted(() => ({ chat: [] as unknown[], health: [] as unknown[] }));
const chatHearings = heard.chat as Hearing<Chat>[];
const healthHearings = heard.health as Hearing<Health>[];

const WELL: Health = { kind: 'health', off: [], line: '' };

vi.mock('@/page-chat', () => ({
  read(life: Life, hear: (event: Chat) => void) {
    heard.chat.push({ life, hear });
    return () => undefined;
  },
}));
vi.mock('@/page-health', async (original) => ({
  ...(await original<object>()),
  // `screen` hears it too, for the notice.
  health(life: Life, hear: (event: Health) => void) {
    heard.health.push({ life, hear });
    hear(WELL);
    return () => undefined;
  },
}));

export const CHAT_OFF = "The chat is off. No new question shows here until the helper finds Whatnot's chat again.";
export const EMPTY = 'No open questions.';

type Asked = { kind: string; [field: string]: unknown };
export type Stage = {
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** Every ask that was sent and is not `screen`'s own. */
  asked: Asked[];
};

function standInForDialog(): void {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
    close(this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
}

const LOOK = { actions: 'left', share: 0.5, helper: true };
const ofScreen = (asked: Asked): boolean => asked.kind === 'store.read' && asked.item === 'screen.look';

// The page of the test that runs.
let now: Document | undefined;

/** An empty page and the fake clock for each test. An error no test asked for fails it. */
export function useStage(page: Document): Stage {
  let errors: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    asked: [],
    another() {
      let life: Life | undefined;
      const end = start((given) => {
        life = given;
      });
      ends.push(end);
      if (life === undefined) throw new Error('`start` gave no life');
      return { life, end };
    },
  };
  beforeEach(() => {
    vi.useFakeTimers();
    standInForDialog();
    page.body.replaceChildren();
    now = page;
    chatHearings.length = 0;
    healthHearings.length = 0;
    errors = [];
    stage.asked = [];
    vi.stubGlobal('chrome', {
      runtime: {
        sendMessage: (asked: Asked) => {
          if (ofScreen(asked)) return Promise.resolve({ ok: true, value: LOOK });
          stage.asked.push(asked);
          return Promise.resolve({ ok: true, value: null });
        },
      },
    });
    stage.another().life.listen(window, 'error', (event) => {
      event.preventDefault();
      errors.push(event.error);
    });
  });
  afterEach(() => {
    // The one that hears the errors is the first set, and the last to end.
    for (const end of ends.reverse()) end();
    ends = [];
    vi.useRealTimers();
    expect(errors).toEqual([]);
  });
  return stage;
}

/** Lets every answer that is ready come in. The clock stays. */
export async function settled(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

/** Starts `screen`, then the part in a life of its own, and lets `screen` have its answer. */
export async function started(stage: Stage): Promise<{ life: Life; end: Stop }> {
  screen(stage.another().life, new URL(location.href));
  const one = stage.another();
  questions(one.life, new URL(location.href));
  await settled();
  return one;
}

let last = 0;
export const say = (who: string, text: string): Line => ({ n: (last += 1), kind: 'say', who, text });
export const join = (who: string): Line => ({ n: (last += 1), kind: 'join', who });
export const notice = (text: string): Line => ({ n: (last += 1), kind: 'notice', text });
/** So many questions of ada's, from the first number on. */
export const many = (count: number, from = 1): Line[] => Array.from({ length: count }, (_, at) => say('ada', `q${String(from + at)}?`));

/** The lives that the module gave to the chat's reader and to the health of the parts. */
export const chatLives = (): Life[] => chatHearings.map(({ life }) => life);
export const healthLives = (): Life[] => healthHearings.map(({ life }) => life);
/** Hands on an event of the chat's, as its reader does. */
export function tell(kind: Chat['kind'], ...lines: Line[]): void {
  for (const { hear } of chatHearings) hear({ kind, lines });
}
/** Hands on which parts are off. */
export function tellOff(...off: Health['off']): void {
  for (const { hear } of healthHearings) hear({ kind: 'health', off, line: off.length === 0 ? '' : 'Something is off.' });
}

/** Every node of one kind in an element or a root, in order. */
function within<Kind extends Node>(top: Node, kind: new () => Kind): Kind[] {
  return [...top.childNodes].flatMap((node) => [...(node instanceof kind ? [node] : []), ...within(node, kind)]);
}
const rootNow = (): ShadowRoot | null | undefined => [...(now?.documentElement.children ?? [])].find(({ shadowRoot }) => shadowRoot)?.shadowRoot;
function one<Kind extends HTMLElement>(what: string, all: readonly Kind[]): Kind {
  const [first, ...more] = all;
  if (!first || more.length > 0) throw new Error(`the helper has ${String(all.length)} of ${what}, not one`);
  return first;
}
/** The place that `screen` gives, with all that the module drew. */
export function place(): HTMLElement {
  const root = rootNow();
  return one('the place for the questions', root ? within(root, HTMLElement).filter(({ dataset }) => dataset.place === 'questions') : []);
}
export const list = (): HTMLElement => one('the list', within(place(), HTMLUListElement));
/** All the elements in one, from the top. */
export const inside = (element: Element): HTMLElement[] => within(element, HTMLElement);
/** What the list holds, row by row. */
export const rows = (): HTMLElement[] => [...list().children] as HTMLElement[];
export const ticks = (): HTMLButtonElement[] => within(list(), HTMLButtonElement);
/** What the list shows, row by row, without the sign on a tick. */
export const shown = (): string[] => rows().map(({ textContent }) => textContent.replace(/^✓/, ''));
/** The tick of the question with these words. */
export function tickOf(words: string): HTMLButtonElement {
  return one(`a tick of "${words}"`, rows().filter(({ textContent }) => textContent.endsWith(words)).flatMap((row) => within(row, HTMLButtonElement)));
}
export const tick = (words: string): void => {
  tickOf(words).click();
};
const inSight = (node: Node | null): boolean => node === null || (!(node instanceof HTMLElement && node.hidden) && inSight(node.parentNode));
/** All the words in the place outside its list that are in sight. */
export function around(): string[] {
  const rowsOf = list();
  return within(place(), Text).filter((text) => text.data !== '' && !rowsOf.contains(text) && inSight(text)).map(({ data }) => data);
}
export const count = (): string | undefined => around().find((words) => words.endsWith(' open'));
/** `Undo`, while it is in sight. */
export const undo = (): HTMLButtonElement | undefined => within(place(), HTMLButtonElement).find((button) => button.textContent === 'Undo' && inSight(button));
export function pressUndo(): void {
  const button = undo();
  if (!button) throw new Error('`Undo` does not show');
  button.click();
}
/** What has the focus in the helper's screen. */
export const focused = (): Element | null | undefined => rootNow()?.activeElement;
