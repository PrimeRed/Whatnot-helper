// What the tests of this module share: a stand-in for Chrome's
// `runtime`, seen from both of its sides, and the addresses. It is
// this module's own: no other may import it.
import { vi } from 'vitest';

export const ID = 'abcdefghijklmnopabcdefghijklmnop';
export const HOST = 'https://www.whatnot.com';
export const SHOW = `${HOST}/dashboard/live/one`;
export const NEXT_SHOW = `${HOST}/dashboard/live/two`;
export const ELSEWHERE = `${HOST}/dashboard/products`;

export const HELLO = { kind: 'shell.hello' } as const;
export const NOTHING = { ok: true, value: null } as const;
export const REFUSED = { ok: false, reason: { kind: 'refused', why: 'sender' } } as const;
export const UNANSWERED = { ok: false, reason: { kind: 'unanswered' } } as const;

type Listener = (message: unknown, sender: object, reply: (answer: unknown) => void) => unknown;

/** Puts Chrome's `runtime` in place for one test. */
export function standIn() {
  const listeners: Listener[] = [];
  /** What Chrome does with an ask. It answers with nothing where a test does not say. */
  const sendMessage = vi.fn<(message: unknown) => Promise<unknown>>(() => Promise.resolve(NOTHING));
  vi.stubGlobal('chrome', {
    runtime: {
      id: ID,
      sendMessage,
      onMessage: {
        addListener: (listener: Listener) => listeners.push(listener),
        removeListener: (listener: Listener) => listeners.splice(listeners.indexOf(listener), 1),
      },
    },
  });
  return {
    sendMessage,
    listeners,
    /** Hands a message to the door, as Chrome does, and gives its answer. */
    hand: (message: unknown, sender: object) =>
      new Promise((reply) => {
        for (const listener of listeners) listener(message, sender, reply);
      }),
  };
}

/** Until every answer that is on its way has come. */
export const settled = (): Promise<void> => new Promise((done) => setImmediate(done));
