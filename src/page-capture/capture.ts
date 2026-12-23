// The Capture button: one real press of it makes one copy and hands
// one file to Chrome (D12).
import type { Stop } from '@/lifecycle';
import type { PagePart } from '@/shell';
import type { Result } from '@/types';
import { openBox } from './box';
import { type CaptureFile, fileOf } from './file';
import { save } from './save';
import { scrub } from './scrub';
import type { FindSeat, Seat } from './seat';

// What this module needs of Chrome's own `chrome`.
declare const chrome: { readonly runtime: { getManifest(): { readonly version: string } } };

const COPIED_FOR_MS = 10_000;
const FAILED = 'No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere.';
const copied = (name: string): string => `Copy made: ${name}. Look for it in Chrome's downloads. Nothing was sent anywhere.`;

const STYLES = `
.capture {
  box-sizing: border-box;
  margin: 0;
  padding: 4px 12px;
  font: 600 13px/18px system-ui, sans-serif;
  color: #ffffff;
  background: #1f2328;
  border: 1px solid #ffffff;
  border-radius: 6px;
  cursor: pointer;
}
.capture:hover {
  background: #3d444d;
}
.capture:focus-visible {
  outline: 3px solid #1f6feb;
  outline-offset: 1px;
  box-shadow: 0 0 0 6px #ffffff;
}
`;

/** The part with the button, in the seat that the way leads to, or in a box of its own. */
export function capture(findSeat?: FindSeat): PagePart {
  return (life) => {
    const seat = findSeat?.(life, STYLES) ?? openBox(life, STYLES);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'capture';
    button.textContent = 'Capture';
    seat.place.append(button);
    life.atEnd(() => {
      button.remove();
    });

    let takeBack: Stop = () => undefined;
    life.listen(button, 'click', (event) => {
      // One that the page's own script makes is no press (D16).
      if (!event.isTrusted) return;
      takeBack();
      const made = copyPage(seat);
      if (!made.ok) {
        takeBack = seat.say('fault', FAILED);
        return;
      }
      const goes = seat.say('news', copied(made.value.name));
      const stopWaiting = life.after(COPIED_FOR_MS, goes);
      takeBack = () => {
        stopWaiting();
        goes();
      };
    });
  };
}

/** Copies the page and saves the file, or nothing of it. It never throws. */
function copyPage(seat: Seat): Result<CaptureFile, { kind: 'unclean' } | { kind: 'threw' }> {
  try {
    const file = fileOf(scrub(document.documentElement, seat.own()), new Date(), chrome.runtime.getManifest().version);
    if (file.ok) save(file.value);
    return file;
  } catch (fault) {
    // For the browser to show, in the script's own world.
    reportError(fault);
    return { ok: false, reason: { kind: 'threw' } };
  }
}
