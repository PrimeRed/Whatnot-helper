// The one way to the door, from the page's script and the helper's
// own pages, for any list of kinds.
import { isRecord } from './checks';
import { type AskedOf, type Lines, UNANSWERED } from './list';

// What this file needs of Chrome's own `chrome`. There is none
// without an extension.
declare const chrome: { readonly runtime: { sendMessage(message: unknown): Promise<unknown> } };

const isResult = (came: unknown): boolean =>
  isRecord(came) &&
  ((came.ok === true && 'value' in came) || (came.ok === false && isRecord(came.reason) && typeof came.reason.kind === 'string'));

/** Sends one ask, once: nothing is retried (L3). Its promise never fails. */
export async function askDoor<List extends Lines, K extends keyof List>(ask: List[K]['ask']): Promise<AskedOf<List[K]>> {
  try {
    const came = await chrome.runtime.sendMessage(ask);
    // The door gives that kind's answers and its own reasons, and no other.
    return isResult(came) ? (came as AskedOf<List[K]>) : UNANSWERED;
  } catch {
    // Chrome has no door to bring it to: the background part is gone,
    // this copy was cut off by a reload, or there is no extension.
    return UNANSWERED;
  }
}
