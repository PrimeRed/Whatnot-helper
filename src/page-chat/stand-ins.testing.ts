// What the tests of this module share: a stage with a life, the fake
// clock and the errors of the script's own world, and a page with a
// chat whose lines have the shapes that `fakes/captured/outline.txt`
// shows. It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { type Chat, read } from '@/page-chat';
import { type Health, health } from '@/page-health';

export type Stage = {
  /** The life that a listener would be started with. */
  life: Life;
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** The errors that reached the `error` event since it was last asked. */
  errors(): unknown[];
};

/** An empty page, the fake clock and a new life for each test. An error no test asked for fails it. */
export function useStage(): Stage {
  let seen: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    life: undefined as never,
    another() {
      let life: Life | undefined;
      const end = start((given) => {
        life = given;
      });
      ends.push(end);
      if (life === undefined) throw new Error('`start` gave no life');
      return { life, end };
    },
    errors() {
      const taken = seen;
      seen = [];
      return taken;
    },
  };
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.replaceChildren();
    stage.another().life.listen(window, 'error', (event) => {
      event.preventDefault();
      seen.push(event.error);
    });
    stage.life = stage.another().life;
  });
  afterEach(() => {
    // The one that hears the errors is the first set, and the last to end.
    for (const end of ends.reverse()) end();
    ends = [];
    vi.useRealTimers();
    expect(stage.errors()).toEqual([]);
  });
  return stage;
}

/** A turn of the script, after which the page's word has come. The clock stays. */
export async function turn(): Promise<void> {
  await Promise.resolve();
}

type Attributes = Readonly<Record<string, string>>;

export function el(name: string, attributes: Attributes = {}, ...inside: (Node | string)[]): HTMLElement {
  const element = document.createElement(name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  element.append(...inside);
  return element;
}

/** Whatnot's chat, in the page's body, with these lines in it. */
export function putChat(...lines: Element[]): { chat: HTMLElement; lines: HTMLElement } {
  const holder = el('div', {}, ...lines);
  const chat = el(
    'section',
    {},
    el('h2', {}, el('strong', {}, 'Chat')),
    el(
      'section',
      {},
      el('div', {}, el('div', {}, el('div', {}, el('button', { type: 'button' }, el('strong', {}, 'Hello'))), el('div')), el('div', {}, el('button', { type: 'button', tabindex: '-1', 'aria-hidden': 'true' }), el('div', { tabindex: '0' }, el('div', {}, holder))), el('div', {}, el('form', {}, el('input', { placeholder: 'Say something' })))),
    ),
  );
  document.body.append(chat);
  return { chat, lines: holder };
}

/** A viewer's picture, or the first letter of their name in its place. */
const PICTURES = {
  picture: () => el('img', { alt: 'a picture' }),
  letter: () => el('span', {}, el('span', {}, 'T')),
};
/** What may stand after a name, in each of the ways that the copies show. */
const BADGES = {
  inSpan: () => el('span', {}, el('div', {}, el('div', {}, document.createElementNS('http://www.w3.org/2000/svg', 'svg')), el('strong', {}, '12'))),
  inDiv: () => el('div', {}, el('div', {}, document.createElementNS('http://www.w3.org/2000/svg', 'svg')), el('strong', {}, 'New')),
  bare: () => el('div', {}, el('strong', {}, el('span', {}, 'Host'))),
};

export type Look = { picture?: keyof typeof PICTURES; badges?: readonly (keyof typeof BADGES)[] };

/** A line as Whatnot makes each one that the copies show, a message's and a join's alike. */
export function line(who: string, words: string | readonly (Node | string)[], { picture = 'picture', badges = [] }: Look = {}): HTMLElement {
  return el(
    'div',
    {},
    el(
      'div',
      {},
      el(
        'div',
        {},
        el('button', { 'aria-label': who, type: 'button' }, el('div', {}, el('span', {}, PICTURES[picture](), el('div')))),
        el('div', {}, el('div', {}, el('button', { 'aria-label': who, type: 'button' }, el('strong', {}, who)), ...badges.map((badge) => BADGES[badge]())), el('span', {}, ...(typeof words === 'string' ? [words] : words))),
      ),
    ),
  );
}

export const JOINED = 'joined 👋';
export const join = (who: string): HTMLElement => line(who, JOINED);
/** A line made in a way that no copy shows. */
export const other = (...inside: (Node | string)[]): HTMLElement => el('div', {}, el('p', {}, ...inside));
/** So many messages, from the first number on. */
export const many = (count: number, from = 1): HTMLElement[] => Array.from({ length: count }, (_, at) => line('ada', `line ${String(from + at)}`));

/** All that `read` hands on from now, the first call's among it. */
export function hearChat(life: Life): { events: Chat[]; stop: Stop } {
  const events: Chat[] = [];
  const stop = read(life, (event) => {
    events.push(event);
  });
  return { events, stop };
}

/** An event in short: its kind, and each line's number and words. */
export const short = ({ kind, lines }: Chat): [string, ...string[]] => [kind, ...lines.map((one) => `${String(one.n)} ${one.kind === 'join' ? one.who : one.text}`)];

/** Everything `health` hands on from now, the first call's among it. */
export function hearHealth(life: Life): Health[] {
  const events: Health[] = [];
  health(life, (event) => {
    events.push(event);
  });
  return events;
}

export const WELL: Health = { kind: 'health', off: [], line: '' };
export const CHAT_OFF: Health = {
  kind: 'health',
  off: ['chat'],
  line: "Off: the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.",
};

/** The observers that observe, and what each was set on. The test hands in jsdom's own, which does the work. */
export function countObservers(Observer: new (hear: MutationCallback) => MutationObserver): { set: { target: Node; what: MutationObserverInit | undefined }[]; observing: Set<object> } {
  const set: { target: Node; what: MutationObserverInit | undefined }[] = [];
  const observing = new Set<object>();
  vi.stubGlobal('MutationObserver', class extends Observer {
    override observe(target: Node, what?: MutationObserverInit) {
      set.push({ target, what });
      observing.add(this);
      super.observe(target, what);
    }
    override disconnect() {
      observing.delete(this);
      super.disconnect();
    }
  });
  return { set, observing };
}
