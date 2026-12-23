// What the tests of this module share: a stand-in for Chrome's
// `runtime` and for the network, the senders that Chrome names, and a
// list of kinds of their own. It is this module's own: no other may
// import it.
import { afterEach, expect, vi } from 'vitest';
import type { Result } from '@/types';
import { flag, name, orNothing, record, words } from '@/router';
import { type Close, openDoor } from './door';
import type { Asker, TableOf } from './list';

const ID = 'abcdefghijklmnopabcdefghijklmnop';
const SHOW = 'https://www.whatnot.com/dashboard/live/one';
const OWN = `chrome-extension://${ID}/settings.html`;

/** Whom Chrome names, as the trial saw them: each a sender that may ask. */
export const PAGE = { id: ID, url: SHOW, origin: 'https://www.whatnot.com', frameId: 0, tab: { url: SHOW } };
export const OWN_TAB = { id: ID, url: OWN, origin: `chrome-extension://${ID}`, frameId: 0, tab: { url: OWN } };
export const OWN_NO_TAB = { id: ID, url: OWN, origin: `chrome-extension://${ID}` };

export const sellerPage = (address: URL): boolean =>
  address.origin === 'https://www.whatnot.com' && address.pathname.startsWith('/dashboard/live/');

type Reply = (answer: unknown) => void;
type Listener = (message: unknown, sender: object, reply: Reply) => unknown;

class Heard {
  readonly listeners: Listener[] = [];
  addListener(listener: Listener): void {
    this.listeners.push(listener);
  }
  removeListener(listener: Listener): void {
    const at = this.listeners.indexOf(listener);
    if (at >= 0) this.listeners.splice(at, 1);
  }
}

// Chrome carries a message and an answer as JSON.
const carried = (value: unknown): unknown => {
  const text = JSON.stringify(value) as string | undefined;
  return text === undefined ? undefined : JSON.parse(text);
};

/** What Chrome says, to both sides, of an answer that is no plain data. */
export const NOT_CARRIED = 'Could not serialize message.';

/** Until all that was handed over has been dealt with. */
const settled = (): Promise<void> => new Promise((done) => setImmediate(done));

/** Chrome's `runtime`, as an extension has it. */
class Runtime {
  readonly id = ID;
  readonly onMessage = new Heard();
  readonly onMessageExternal = new Heard();
  readonly onConnect = new Heard();
  readonly onConnectExternal = new Heard();
  /** What Chrome does with an ask. Each test says. */
  readonly sendMessage = vi.fn<(message: unknown) => Promise<unknown>>();

  /**
   * Hands a message to the listeners set by now, and gives every
   * answer that Chrome would carry back. An answer given after its
   * listener returned is dropped, unless that listener said that one
   * would come. What a listener throws goes to the sender, as text,
   * and an answer that cannot be carried fails the ask, as Chrome's
   * own word: no second reply mends it.
   */
  async hand(message: unknown, sender: object): Promise<unknown[]> {
    const answers: unknown[] = [];
    for (const listener of [...this.onMessage.listeners]) {
      let open = true;
      const reply: Reply = (answer) => {
        if (!open) return;
        try {
          answers.push(carried(answer));
        } catch {
          open = false;
          answers.push(NOT_CARRIED);
          throw new TypeError(NOT_CARRIED);
        }
      };
      try {
        open = listener(carried(message), sender, reply) === true;
      } catch (error) {
        answers.push(String(error));
        open = false;
      }
    }
    await settled();
    return answers;
  }
}

const NETWORK = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'];
const called: string[] = [];

// Line 3, for every test of a file that imports this one: whatever was
// handed on or refused, the network was not called.
afterEach(() => {
  expect(called.splice(0)).toEqual([]);
});

/** Puts the stand-ins in place for one test. */
export function standIn() {
  const runtime = new Runtime();
  vi.stubGlobal('chrome', { runtime });
  for (const way of NETWORK) vi.stubGlobal(way, function call() { called.push(way); });
  return { runtime };
}

/** The list of the tests. */
export type Own = {
  readonly 'note.save': {
    readonly ask: { readonly kind: 'note.save'; readonly id: string; readonly text: string; readonly pinned: boolean | null };
    readonly answer: Result<{ readonly count: number }, { readonly kind: 'full' }>;
  };
  readonly 'note.clear': { readonly ask: { readonly kind: 'note.clear' }; readonly answer: Result<null, never> };
  readonly 'key.save': { readonly ask: { readonly kind: 'key.save' }; readonly answer: Result<null, never> };
};

export const SAVE = { kind: 'note.save', id: 'note-1', text: 'call back', pinned: null } as const;
export const SAVED = { ok: true, value: { count: 1 } } as const;
export const DONE = { ok: true, value: null } as const;

/** A refusal, as an asker gets it. */
export const refused = (why: 'sender' | 'kind' | 'shape') => ({ ok: false, reason: { kind: 'refused', why } });
export const UNANSWERED = { ok: false, reason: { kind: 'unanswered' } };

/**
 * An entry for each kind of the list: `note.save` for both askers,
 * `note.clear` for the page's script alone, `key.save` for an own page
 * alone.
 */
export function entries() {
  const save = vi.fn<(ask: Own['note.save']['ask'], from: Asker) => Promise<Own['note.save']['answer']>>(() => Promise.resolve(SAVED));
  const clear = vi.fn<(ask: Own['note.clear']['ask'], from: Asker) => Promise<Own['note.clear']['answer']>>(() => Promise.resolve(DONE));
  const key = vi.fn<(ask: Own['key.save']['ask'], from: Asker) => Promise<Own['key.save']['answer']>>(() => Promise.resolve(DONE));
  const table: TableOf<Own> = {
    'note.save': { from: ['page', 'own'], asks: record({ id: name(10), text: words(100), pinned: orNothing(flag) }), answer: save },
    'note.clear': { from: ['page'], asks: record({}), answer: clear },
    'key.save': { from: ['own'], asks: record({}), answer: key },
  };
  /** How many asks were handed on. */
  const handed = () => save.mock.calls.length + clear.mock.calls.length + key.mock.calls.length;
  return { table, save, clear, key, handed };
}

/** Opens the door on the tests' list, in stand-ins of its own. */
export function openOwn() {
  const stand = standIn();
  const own = entries();
  const close: Close = openDoor<Own>(own.table, sellerPage);
  return { ...stand, ...own, close };
}
