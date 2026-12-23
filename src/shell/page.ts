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
  const root = document.documentElement;
  root.setAttribute(MARK, answer.ok ? 'on' : 'alone');
  life.atEnd(() => {
    root.removeAttribute(MARK);
  });
}
