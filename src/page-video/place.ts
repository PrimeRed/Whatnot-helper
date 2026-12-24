// A placing: Whatnot's picture in a place of the helper's, for as long
// as a life lasts. What it says of itself is plain data.
import type { Life, Part, Stop } from '@/lifecycle';
import { need } from '@/page-health';
import type { PageEvent, Result } from '@/types';
import { lift, type Lifted } from './lift';
import { type Picture, pictures } from './picture';

/** Whether the picture stands in its place, and its own size: 0 by 0 while it does not. */
export type Video = PageEvent<'video', { placed: boolean; wide: number; high: number }>;

const NOT_PLACED: Video = { kind: 'video', placed: false, wide: 0, high: 0 };

const AGAIN_MS = 1000;

// The placing that stands. A second one of the same element would undo
// the first one's lift.
let standing: Part | undefined;

/** Lifts Whatnot's picture over `into`, and tells `hear` how it stands: at once, and at each change. */
export function place(life: Life, into: Element, hear: (event: Video) => void): Result<Stop, { kind: 'taken' }> {
  if (standing !== undefined) return { ok: false, reason: { kind: 'taken' } };
  const placing = life.part();
  standing = placing;
  placing.atEnd(() => {
    standing = undefined;
  });

  const last: { told?: Video } = {};
  const tell = (now: Video) => {
    const { told } = last;
    if (placing.ended || (told?.placed === now.placed && told.wide === now.wide && told.high === now.high)) return;
    last.told = now;
    try {
      hear(now);
    } catch (error) {
      // A fault of the listener's is none of the picture's.
      reportError(error);
    }
  };

  need(placing, 'video', pictures, ({ picture }, whole) => {
    holdIn(whole, picture as Picture, into, tell);
  });
  // Where it was not found, nothing has been told yet.
  if (last.told === undefined) tell(NOT_PLACED);
  return {
    ok: true,
    value: () => {
      placing.end();
    },
  };
}

/** Lifts the picture, and holds it in its place until the life ends. Throws where the first lift does not hold. */
function holdIn(whole: Life, picture: Picture, into: Element, tell: (event: Video) => void): void {
  let lifted: Lifted | undefined = lift(picture, into);
  let faulted = false;

  function fall(): void {
    lifted?.undo();
    lifted = undefined;
    tell(NOT_PLACED);
  }
  whole.atEnd(fall);

  function stand(): void {
    const { videoWidth: wide, videoHeight: high } = picture;
    // One that has just lost its picture is `page-health`'s to call lost.
    if (wide > 0 && high > 0) tell({ kind: 'video', placed: true, wide, high });
    // Nothing says that the place has moved, or that Chrome has ended
    // the lift: it is looked at before each frame.
    whole.frame(() => {
      attempt(() => lifted?.hold());
    });
  }

  function attempt(put: () => void): void {
    try {
      put();
    } catch (error) {
      fall();
      // Handed on once, not at each try while it stays so.
      if (!faulted) reportError(error);
      faulted = true;
      // What stood in the way may pass, as a parent that the page hid.
      whole.after(AGAIN_MS, () => {
        attempt(() => {
          lifted = lift(picture, into);
          faulted = false;
        });
      });
      return;
    }
    stand();
  }

  stand();
}
