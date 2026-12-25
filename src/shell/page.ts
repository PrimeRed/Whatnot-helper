// The page's script: starts the parts with a seller live page, and
// marks the page while the helper is on.
import { type Life, start, type Stop } from '@/lifecycle';
import { ask } from '@/router';
import { placeOf, sellerPage } from './seller-page';

/** Sets what it needs in the life of the show's page that it is given. */
export type PagePart = (life: Life, show: URL) => void;

// By it a test, a coder and Whatnot's own page can tell that the
// helper is on: nothing is built to hide it (D16).
const MARK = 'data-whatnot-helper';

// Whatnot's page throws out what it did not put there as it finishes
// loading. Looked for by the clock, and not at each change: a page that
// threw the mark out every time would then be kept busy without end.
const LOOK_EVERY_MS = 1000;

/** For the page's script, which calls it once, with the list of parts. */
export function startPage(parts: readonly PagePart[]): Stop {
  return start((life, address) => {
    if (!sellerPage(address)) return;
    for (const part of parts) {
      try {
        part(life, address);
      } catch (fault) {
        // For the browser to show: the other parts go on (D10).
        reportError(fault);
      }
    }
    markPage(life).catch(reportError);
  }, placeOf);
}

async function markPage(life: Life): Promise<void> {
  const answer = await ask<'shell.hello'>({ kind: 'shell.hello' });
  if (life.ended) return;
  const says = answer.ok ? 'on' : 'alone';
  // The root of now: the page may have put a new one in its place, and
  // has none for a moment where it took the old one out first.
  const rootNow = () => document.querySelector(':root');
  let marked: Element | null = null;
  const putOn = () => {
    const root = rootNow();
    if (!root) return;
    if (root !== marked) marked?.removeAttribute(MARK);
    marked = root;
    if (root.getAttribute(MARK) !== says) root.setAttribute(MARK, says);
  };
  putOn();
  life.every(LOOK_EVERY_MS, putOn);
  life.atEnd(() => {
    marked?.removeAttribute(MARK);
    // A new root that was copied from the old one bears the mark too.
    rootNow()?.removeAttribute(MARK);
  });
}
