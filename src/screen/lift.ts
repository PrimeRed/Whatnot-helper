// The helper's screen over Whatnot's page, and away again: the one
// element at the page's root, the dialog that Chrome lifts, the video
// in its place, and where the focus is.
import type { Life, Part, Stop } from '@/lifecycle';
import { place as placeVideo } from '@/page-video';
import type { Layout } from './layout';

// Whatnot's page throws out what it did not put there as it finishes
// loading. Looked for by the clock, and not at each change: a page that
// threw the screen out every time would then be kept busy without end.
const LOOK_EVERY_MS = 1000;

const nothing: Stop = () => undefined;

export type Lift = {
  /** Lifts the screen over the page. `first`: the seller has not been on it, and no button of its gets the focus. */
  up(first: boolean): void;
  /** Takes it down, and leaves Whatnot's page as it was. */
  down(): void;
};

/** Whether the seller types in it, and not only presses it. */
function isWritten(element: Element | null): element is HTMLElement {
  if (element instanceof HTMLInputElement) return ['text', 'search', 'number', 'tel', 'url', 'email', 'password'].includes(element.type);
  return element instanceof HTMLTextAreaElement || (element instanceof HTMLElement && element.isContentEditable);
}

/** Puts the element in the page, with Whatnot's own screen showing. `closed` is called where another hand took the screen down. */
export function openLift(life: Life, { host, root, dialog, video, turn, drawOn }: Layout, closed: () => void): Lift {
  // The placing of the video, for as long as the helper's screen shows.
  let showing: Part | undefined;
  // The box that the seller was typing in as the screen was left.
  let written: HTMLElement | undefined;
  // The one that the mouse takes the focus from as it goes down on the switch.
  let takenFrom: HTMLElement | undefined;

  const writtenNow = () => (isWritten(root.activeElement) ? root.activeElement : undefined);

  function putIn(): void {
    if (host.isConnected) return;
    // The root of now: the page may have put a new one in its place.
    document.documentElement.append(host);
  }

  /** Lifts the screen over the page, and then the picture over the screen. */
  function lift(): void {
    showing?.end();
    putIn();
    if (dialog.open) dialog.close();
    // Before the box is drawn on it: Chrome gives the focus back, at the
    // close, to what has it now, and that may be the switch.
    dialog.showModal();
    drawOn('helper');
    // Chrome gives the focus to the first button: a press by habit
    // would then act.
    dialog.focus();
    showing = life.part();
    const placed = placeVideo(showing, video, nothing);
    if (!placed.ok) throw new Error("Whatnot's video is placed by another than the helper's screen.");
  }

  /** Gives the focus to the box that had it as the screen was left, or else to the switch. */
  function goOn(): void {
    written?.focus();
    if (written === undefined || root.activeElement !== written) turn.focus();
    written = undefined;
  }

  putIn();
  life.atEnd(() => {
    host.remove();
  });
  life.every(LOOK_EVERY_MS, () => {
    if (host.isConnected) return;
    if (showing) lift();
    else putIn();
  });
  life.listen(turn, 'pointerdown', () => {
    takenFrom = writtenNow();
  });
  life.listen(turn, 'blur', () => {
    takenFrom = undefined;
  });
  // Said some time after the close, when it may be lifted again.
  life.listen(dialog, 'close', () => {
    if (showing && !dialog.open) closed();
  });

  return {
    up(first) {
      lift();
      if (!first) goOn();
    },
    down() {
      written = writtenNow() ?? takenFrom;
      takenFrom = undefined;
      showing?.end();
      showing = undefined;
      // The switch may have had the focus as the screen was lifted: it
      // is to be in sight as Chrome gives that back.
      drawOn('whatnot');
      if (dialog.open) dialog.close();
    },
  };
}
