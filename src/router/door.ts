// The door: the one listener of the background part, for any list of
// kinds.
import type { Reason, Result, Wire } from '@/types';
import { type Check, isRecord, lets } from './checks';
import { type Asker, type Lines, type Refused, type TableOf, UNANSWERED } from './list';
import { askerOf, type Sender } from './sender';

type Reply = (answer: Result<Wire, Reason>) => void;
type Listener = (message: unknown, sender: Sender, reply: Reply) => true;

// What this file needs of Chrome's own `chrome`.
declare const chrome: {
  readonly runtime: {
    readonly id: string;
    readonly onMessage: { addListener(listener: Listener): void; removeListener(listener: Listener): void };
  };
};

export type Close = () => void;

// An entry of any kind, as the door holds it.
type AnyEntry = {
  readonly from: readonly Asker[];
  readonly asks: Check<unknown>;
  readonly answer: (ask: never, from: Asker) => Promise<Result<Wire, Reason>>;
};

const refused = (why: 'sender' | 'kind' | 'shape'): Refused => ({ ok: false, reason: { kind: 'refused', why } });

// What closes the door that stands.
let closeStanding: Close = () => undefined;

/** Opens the door on a list's table, in the place of one that stands. */
export function openDoor<List extends Lines>(table: TableOf<List>, sellerPage: (address: URL) => boolean): Close {
  const { id, onMessage } = chrome.runtime;
  // A map knows no kinds but these, as a record knows `constructor`.
  const entries = new Map(Object.entries<AnyEntry>(table));

  async function answerTo(message: unknown, sender: Sender): Promise<Result<Wire, Reason>> {
    const asker = askerOf(sender, id, sellerPage);
    if (asker === null) return refused('sender');
    if (!isRecord(message)) return refused('kind');
    const { kind, ...fields } = message;
    const entry = typeof kind === 'string' ? entries.get(kind) : undefined;
    if (entry === undefined) return refused('kind');
    if (!entry.from.includes(asker)) return refused('sender');
    if (!lets(entry.asks, fields)) return refused('shape');
    // Its check has let it through: it is what this answerer asks for.
    return entry.answer(message as never, asker);
  }

  async function answer(message: unknown, sender: Sender): Promise<Result<Wire, Reason>> {
    try {
      return await answerTo(message, sender);
    } catch (error) {
      // Left to Chrome, the error's text would go to the sender (D13).
      reportError(error);
      return UNANSWERED;
    }
  }

  const listener: Listener = (message, sender, reply) => {
    // Chrome takes one reply. One that it cannot carry throws here, and
    // Chrome fails the asker's promise by itself.
    answer(message, sender).then(reply).catch(reportError);
    // Says to Chrome that the answer is still to come.
    return true;
  };

  closeStanding();
  onMessage.addListener(listener);
  closeStanding = () => {
    onMessage.removeListener(listener);
  };
  return closeStanding;
}
