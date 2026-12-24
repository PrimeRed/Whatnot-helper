// The seat that the button takes where it is given none: a small box in
// the bottom left corner, behind a shadow root of its own.
import type { Life } from '@/lifecycle';
import type { Seat } from './seat';

// What is marked important here wins over any style of Whatnot's page.
const BOX = `
:host {
  all: initial !important;
  position: fixed !important;
  left: 12px !important;
  bottom: 12px !important;
  z-index: 2147483647 !important;
  max-width: 340px !important;
}
p {
  margin: 0;
  font: 13px/18px system-ui, sans-serif;
  color: #ffffff;
  background: #1f2328;
  border-radius: 6px;
  overflow-wrap: anywhere;
}
p:not(:empty) {
  margin-top: 6px;
  padding: 8px 10px;
}
`;

// Whatnot's page throws out what it did not put there as it finishes
// loading. Looked for by the clock, and not at each change: a page that
// threw the box out every time would then be kept busy without end.
const LOOK_EVERY_MS = 1000;

/** Puts the box in the page for as long as the life lasts, and back where the page threw it out. */
export function openBox(life: Life, styles: string): Seat {
  const box = document.createElement('div');
  const sheet = document.createElement('style');
  sheet.textContent = BOX + styles;
  const place = document.createElement('div');
  // There before it has a line: a screen reader says what comes into it.
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  box.attachShadow({ mode: 'open' }).append(sheet, place, status);
  const putIn = () => {
    // The root of now: the page may have put a new one in its place.
    if (!box.isConnected) document.documentElement.append(box);
  };
  putIn();
  life.every(LOOK_EVERY_MS, putIn);
  life.atEnd(() => {
    box.remove();
  });

  return {
    place,
    say(_tone, line) {
      const words = document.createTextNode(line);
      status.replaceChildren(words);
      return () => {
        words.remove();
      };
    },
    own: () => [box],
  };
}
