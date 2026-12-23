// When a life ends and the next begins: at a move of the page, and
// for good when the extension reloads or the starter says so.
import { type Life, openLife, type Part, type Stop } from './life';

// What this module needs of Chrome's own `chrome`. There is none in a
// unit test, and no `runtime` outside an extension.
declare const chrome: { readonly runtime?: { readonly id?: string } } | undefined;

const LOOK_EVERY_MS = 1000;

/**
 * Whether this copy of the script was cut off from its extension. A
 * copy keeps the `runtime` it was started with, whose id Chrome takes
 * away at the reload. Without an id to begin with it is never cut off.
 */
function cutOffCheck(): () => boolean {
  const runtime = typeof chrome === 'undefined' ? undefined : chrome.runtime;
  if (runtime?.id === undefined) return () => false;
  return () => runtime.id === undefined;
}

/** Whether the page has left the place it is at now. Once it has, it stays so. */
function moveCheck(place: (address: URL) => string): () => boolean {
  let href = location.href;
  const here = place(new URL(href));
  let moved = false;
  return () => {
    if (!moved && location.href !== href) {
      // Kept only once `place` has answered: if it throws, it is asked again.
      const now = location.href;
      moved = place(new URL(now)) !== here;
      href = now;
    }
    return moved;
  };
}

/**
 * Calls `each` at once with a life and the page's address, and again
 * with a new life after each move to another place. Two addresses are
 * one place where `place` gives both the same name; without it, every
 * change of the address is a move. Gives back what ends it all.
 */
export function start(
  each: (life: Life, address: URL) => void,
  place: (address: URL) => string = (address) => address.href,
): Stop {
  const cutOff = cutOffCheck();
  let life: Part;
  let due: () => boolean;
  let ending = false;
  let stopped = false;

  function begin(moved: () => boolean): void {
    if (stopped) return;
    due = () => moved() || cutOff();
    life = openLife({ due, look });
    each(life, new URL(location.href));
  }

  function look(): void {
    // The end of a life may move the page or stop it all: what comes
    // next is settled once the life has ended.
    if (ending || !due()) return;
    ending = true;
    life.end();
    ending = false;
    if (cutOff()) stop();
    else begin(moveCheck(place));
  }

  function stop(): void {
    stopped = true;
    clearInterval(timer);
    word?.removeEventListener('currententrychange', look);
    life.end();
  }

  // Before the watch is set: if `place` throws here, nothing is left.
  const moved = moveCheck(place);
  // Its own watch, the one thing that outlives a move.
  const timer = setInterval(look, LOOK_EVERY_MS);
  const word = typeof navigation === 'undefined' ? undefined : navigation;
  word?.addEventListener('currententrychange', look);
  begin(moved);
  return stop;
}
