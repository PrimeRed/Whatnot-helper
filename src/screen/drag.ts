// The video's moving to the left or the right, by the mouse and by the
// keys (D23). What comes of each: docs/modules/screen.md, "Moving the
// video". How narrow a side may get is in styles.ts, so where the video
// then stands is measured and not reckoned.
import type { Life } from '@/lifecycle';
import type { Layout, Sides } from './layout';

// How far the mouse goes before a press is a drag, and one arrow's step.
const STILL_PX = 6;
const STEP_PX = 16;
const CENTRE = 0.5;

const ARROWS: Readonly<Record<string, number>> = { ArrowLeft: -STEP_PX, ArrowRight: STEP_PX };

type Move = {
  readonly by: 'mouse' | 'key';
  /** The actions' share as it stood when the move began. */
  readonly began: number;
  /** The share to keep: none while the video stands where it did. */
  share?: number;
};

/** A press on the video: whose it is, where it was, and how far from there the video's middle. */
type Press = { readonly id: number; readonly x: number; readonly toMiddle: number };

export type Drag = {
  /** Ends a move that goes on, as if the seller had let go. */
  letGo(): void;
};

const middleOf = ({ left, width }: DOMRect) => left + width / 2;

/** Lets the seller move the video. `now` gives the sides as they were last kept, and `keep` is handed the actions' share after a move. */
export function openDrag(life: Life, { areas, video, handle, put }: Layout, now: () => Sides, keep: (share: number) => void): Drag {
  let move: Move | undefined;
  let press: Press | undefined;
  // Whether the last press became a drag: Chrome counts one that
  // follows a click at once as a double-click, however far it went.
  let dragged = false;

  const isLeft = () => now().actions === 'left';

  /** The actions' share as it shows, and the room that both sides share. */
  function shown(): { share: number; free: number } {
    const [all, its] = [areas.getBoundingClientRect(), video.getBoundingClientRect()];
    const free = all.width - its.width;
    const left = (its.left - all.left) / free;
    return { share: isLeft() ? left : 1 - left, free };
  }

  function begin(by: Move['by']): Move {
    move = { by, began: shown().share };
    return move;
  }

  /** Puts the video's middle there, or as near as the sides let it. */
  function goTo(one: Move, middle: number): void {
    const [all, { width }] = [areas.getBoundingClientRect(), video.getBoundingClientRect()];
    const left = Math.min(Math.max((middle - width / 2 - all.left) / (all.width - width), 0), 1);
    put({ actions: now().actions, share: isLeft() ? left : 1 - left });
    const { share, free } = shown();
    if (Math.abs(share - one.began) * free < 0.5) delete one.share;
    else one.share = share;
  }

  function letGo(): void {
    const done = move;
    move = undefined;
    press = undefined;
    delete areas.dataset.dragged;
    if (!done) return;
    if (done.share !== undefined && done.share !== now().share) keep(done.share);
    put(now());
  }

  /** Puts the video in the centre, and keeps that at once. */
  function centre(): void {
    letGo();
    begin('key').share = CENTRE;
    letGo();
  }

  function follow({ clientX, buttons, type, pointerId }: PointerEvent): void {
    if (press?.id !== pointerId) return;
    // Let go where it was not heard.
    if (type === 'pointermove' && (buttons & 1) === 0) {
      letGo();
      return;
    }
    if (!move) {
      if (Math.abs(clientX - press.x) <= STILL_PX) return;
      begin('mouse');
      dragged = true;
      areas.dataset.dragged = '';
    }
    if (move) goTo(move, clientX + press.toMiddle);
  }

  // A second finger's coming and going is nothing to the first one's drag.
  function cutOff({ pointerId }: PointerEvent): void {
    if (press?.id === pointerId) letGo();
  }

  life.listen(handle, 'pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    letGo();
    dragged = false;
    press = { id: event.pointerId, x: event.clientX, toMiddle: middleOf(video.getBoundingClientRect()) - event.clientX };
    // Heard wherever the mouse goes, and out of the window too.
    handle.setPointerCapture(event.pointerId);
  });
  // The cursor stays in the box that the seller is typing in.
  life.listen(handle, 'mousedown', (event) => {
    event.preventDefault();
  });
  life.listen(handle, 'pointermove', follow);
  life.listen(handle, 'pointerup', (event) => {
    follow(event);
    cutOff(event);
  });
  for (const type of ['pointercancel', 'lostpointercapture'] as const) life.listen(handle, type, cutOff);
  life.listen(handle, 'blur', letGo);
  life.listen(handle, 'dblclick', () => {
    if (!dragged) centre();
  });

  life.listen(handle, 'keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || press) return;
    const step = ARROWS[event.key];
    if (step === undefined && event.key !== 'Enter') return;
    // An arrow scrolls the screen in a small window.
    event.preventDefault();
    if (step !== undefined) goTo(move ?? begin('key'), middleOf(video.getBoundingClientRect()) + step);
    else if (!event.repeat) centre();
  });
  life.listen(handle, 'keyup', ({ key }) => {
    if (key in ARROWS && move?.by === 'key') letGo();
  });
  life.atEnd(letGo);

  return { letGo };
}
