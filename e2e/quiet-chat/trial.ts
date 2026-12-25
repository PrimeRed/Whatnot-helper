// What stands in for the extension: a script that Vite bundles and
// with-quiet-chat.ts runs in a world of its own in the page, where it
// starts `screen` and this module. No test imports it to run it.
import { type Life, start, type Stop } from '@/lifecycle';
import { quietChat } from '@/quiet-chat';
import { notice, screen } from '@/screen';

export type Trial = {
  /** Starts the two parts. With `kept` each ask is answered: a save as done, and a read of the switch once `answer` is called. Without it nobody answers. */
  begin(kept?: { readonly joins: boolean }): void;
  /** Lets the switch's own read have its answer. */
  answer(): void;
  /** Sets a line in the notice, in a life of its own. */
  say(line: string): void;
  /** Takes that line away. */
  unsay(line: string): void;
  /** Has the two minutes that the module waits for pass at once, where it waits. Gives whether it did. */
  twoMinutes(): boolean;
};

// The one wait of two minutes in this world is the module's. It is kept
// here, for the test to end: no test waits that long.
const TWO_MINUTES = 120_000;
let waits: { readonly id: number; readonly done: () => void } | undefined;
const [set, clear] = [globalThis.setTimeout.bind(globalThis), globalThis.clearTimeout.bind(globalThis)];
Object.assign(globalThis, {
  setTimeout(done: () => void, ms?: number) {
    const id = Number(set(ms === TWO_MINUTES ? () => undefined : done, ms));
    if (ms === TWO_MINUTES) waits = { id, done };
    return id;
  },
  clearTimeout(id?: number) {
    if (waits?.id === id) waits = undefined;
    clear(id);
  },
});

const said = new Map<string, Stop>();
let answerRead: () => void = () => undefined;

const trial: Trial = {
  begin(kept) {
    if (kept) {
      const read = new Promise((reply) => {
        answerRead = () => {
          reply({ ok: true, value: kept });
        };
      });
      const sendMessage = (asked: Record<string, unknown>) => {
        if (asked.kind === 'store.save') return Promise.resolve({ ok: true, value: null });
        return asked.item === 'quiet-chat.look' ? read : Promise.resolve({ ok: true, value: { actions: 'left', share: 0.5, helper: true } });
      };
      Object.assign(globalThis, { chrome: { runtime: { sendMessage } } });
    }
    start((life) => {
      screen(life, new URL(location.href));
      quietChat(life, new URL(location.href));
    });
  },
  answer: () => {
    answerRead();
  },
  say(line) {
    let own: Life | undefined;
    const end = start((life) => {
      own = life;
    });
    if (own) notice(own, 'news', line);
    said.set(line, end);
  },
  unsay: (line) => said.get(line)?.(),
  twoMinutes() {
    const last = waits;
    waits = undefined;
    last?.done();
    return last !== undefined;
  },
};
Object.assign(globalThis, { trial });
