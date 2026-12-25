// What the tests of this module share: a stage with a life, the fake
// clock, the real `screen` and the errors of the script's own world, and
// stand-ins for the chat's reader, for the health of its parts and for
// the background part's answers.
// It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import type { Chat, Line } from '@/page-chat';
import type { Health } from '@/page-health';
import { quietChat } from '@/quiet-chat';
import { fill, screen } from '@/screen';

// A test has these from here, and so with the stand-ins below in the
// place of what they import.
export { fill, quietChat, screen };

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

export const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';
export const CHAT_OFF = "The chat is off. Nothing new shows here until the helper finds Whatnot's chat again.";
export const EMPTY = 'No messages yet.';
export const DONE = { ok: true, value: null } as const;
export const because = (kind: string) => ({ ok: false, reason: { kind } }) as const;

type Asked = { kind: string; [field: string]: unknown };
export type Stage = {
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** What the background part gives to this module's asks: an answer, or a promise of one. */
  answers: { read: unknown; save: unknown };
  /** Every ask of this module's that was sent. */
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
/** Whether `screen` asks, and not this module. A save names every item. */
const ofScreen = (asked: Asked): boolean => asked.item === 'screen.look' || (asked['screen.look'] ?? null) !== null;

/** An empty page and the fake clock for each test. An error no test asked for fails it. */
export function useStage(page: Document): Stage {
  let errors: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    answers: { read: undefined, save: undefined },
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
    stage.answers = { read: { ok: true, value: { joins: false } }, save: DONE };
    stage.asked = [];
    vi.stubGlobal('chrome', {
      runtime: {
        sendMessage: (asked: Asked) => {
          if (ofScreen(asked)) return Promise.resolve(asked.kind === 'store.read' ? { ok: true, value: LOOK } : DONE);
          stage.asked.push(asked);
          return Promise.resolve(asked.kind === 'store.read' ? stage.answers.read : stage.answers.save);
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

/** Starts `screen`, then the part in a life of its own, and lets both have their answers. */
export async function started(stage: Stage): Promise<{ life: Life; end: Stop }> {
  screen(stage.another().life, new URL(location.href));
  const one = stage.another();
  quietChat(one.life, new URL(location.href));
  await settled();
  return one;
}

// The page of the test that runs.
let now: Document | undefined;

let last = 0;
export const say = (who: string, text: string): Line => ({ n: (last += 1), kind: 'say', who, text });
export const join = (who: string): Line => ({ n: (last += 1), kind: 'join', who });
export const notice = (text: string): Line => ({ n: (last += 1), kind: 'notice', text });
export const joins = (count: number): Line[] => Array.from({ length: count }, (_, at) => join(`viewer${String(at + 1)}`));
/** So many messages, from the first number on. */
export const many = (count: number, from = 1): Line[] => Array.from({ length: count }, (_, at) => say('ada', `line ${String(from + at)}`));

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
function one(what: string, fits: (element: HTMLElement) => boolean): HTMLElement {
  const root = [...(now?.documentElement.children ?? [])].find(({ shadowRoot }) => shadowRoot)?.shadowRoot;
  const [first, ...more] = root ? within(root, HTMLElement).filter(fits) : [];
  if (!first || more.length > 0) throw new Error(`the helper has not one ${what}`);
  return first;
}
/** The place that `screen` gives, with all that the module drew. */
export const place = (): HTMLElement => one('place for the chat', ({ dataset }) => dataset.place === 'chat');
export const list = (): HTMLElement => one('list', (element) => element.getAttribute('role') === 'log');
/** The elements of the list, one for each line. */
export const rows = (): HTMLElement[] => [...list().children] as HTMLElement[];
/** All the elements in one, from the top. */
export const inside = (element: Element): HTMLElement[] => within(element, HTMLElement);
/** What the list shows, line by line, as text. */
export const shown = (): string[] => rows().map(({ textContent }) => textContent);
export const switches = (): HTMLInputElement[] => within(place(), HTMLInputElement);
export function theSwitch(): HTMLInputElement {
  const [first] = switches();
  if (!first) throw new Error('no switch');
  return first;
}
export const turnSwitch = (): void => {
  theSwitch().click();
};
const inSight = (node: Node | null): boolean => node === null || (!(node instanceof HTMLElement && node.hidden) && inSight(node.parentNode));
/** All the words in the place outside its list that are in sight. */
export function around(): string[] {
  const lines = list();
  return within(place(), Text).filter((text) => text.data !== '' && !lines.contains(text) && inSight(text)).map(({ data }) => data);
}
/** The button, while it is in sight. */
export const button = (): HTMLButtonElement | undefined => within(place(), HTMLButtonElement).find(inSight);
/** The lines of `screen`'s notice, each with what it is to a screen reader. */
export const noticed = (): [string | null, string][] => [...one('notice', (element) => element.getAttribute('aria-label') === 'Notice').children].map((line) => [line.getAttribute('role'), line.textContent]);
