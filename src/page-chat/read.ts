// The one reading of the chat, for every listener: it starts with the
// first of them and stops with the last.
import { type Life, start, type Stop } from '@/lifecycle';
import { need } from '@/page-health';
import type { PageEvent } from '@/types';
import { countLines, type Lines, linesIn } from './chat';
import { find } from './find';
import type { Line } from './line';

/** `stood`: every line in the chat, told anew. `came`: the new ones alone. */
export type Chat = PageEvent<'stood' | 'came', { readonly lines: readonly Line[] }>;

type Listener = { readonly life: Life; readonly hear: (event: Chat) => void };

type Reading = {
  /** Tells one that was set later what stands, and nothing while the chat is lost. */
  catchUp(late: Listener, others: readonly Listener[]): void;
  stop: Stop;
};

const nothing: Stop = () => undefined;

const listeners = new Set<Listener>();
let reading: Reading | undefined;

function deliver(event: Chat, to: Listener): void {
  if (to.life.ended || !listeners.has(to)) return;
  try {
    to.hear(event);
  } catch (error) {
    // One listener's fault keeps the lines from no other.
    reportError(error);
  }
}

function openReading(): void {
  const numbers = countLines();
  let found: { readonly element: Element; readonly lines: Lines } | undefined;

  // One event reaches every listener before the next does, also where one
  // of them sets another from within its `hear`.
  const waiting: { readonly event: Chat; readonly to: readonly Listener[] }[] = [];
  let telling = false;
  function tell(event: Chat | undefined, to: readonly Listener[]): void {
    if (event === undefined) return;
    waiting.push({ event, to });
    if (telling) return;
    telling = true;
    for (let next = waiting.shift(); next !== undefined; next = waiting.shift()) {
      for (const one of next.to) deliver(next.event, one);
    }
    telling = false;
  }

  const mine: Reading = {
    catchUp(late, others) {
      if (found?.element.isConnected !== true) return;
      // What the page has not sent word of yet is new to the others.
      tell(found.lines.next(), others);
      deliver(found.lines.all(), late);
    },
    stop: nothing,
  };
  reading = mine;

  // A life of its own, since any listener's may end before the others'.
  const stop = start(
    (life) => {
      need(life, 'chat', find, ({ lines: element }, whole) => {
        const lines = linesIn(element, numbers);
        found = { element, lines };
        whole.atEnd(() => {
          found = undefined;
        });
        whole.watch(element, { childList: true }, (changes) => {
          lines.left(changes);
          tell(lines.next(), [...listeners]);
        });
        tell(lines.all(), [...listeners]);
      });
    },
    () => 'page',
  );
  // The first word may have been the last listener's end.
  if (reading === mine) mine.stop = stop;
  else stop();
}

function closeReading(): void {
  const last = reading;
  reading = undefined;
  last?.stop();
}

/** Hands `hear` the chat's lines for as long as `life` lasts: those that stand, then each new one. */
export function read(life: Life, hear: (event: Chat) => void): Stop {
  if (life.ended) return nothing;
  const others = [...listeners];
  const mine: Listener = { life, hear };
  listeners.add(mine);
  const leave = () => {
    if (!listeners.delete(mine)) return;
    forget();
    if (listeners.size === 0) closeReading();
  };
  const forget = life.atEnd(leave);
  if (reading === undefined) openReading();
  else reading.catchUp(mine, others);
  return leave;
}
