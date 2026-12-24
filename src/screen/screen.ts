// The part of the page's script that shows the helper's screen, and
// what the features ask of it while it stands.
import type { Life, Part, Stop } from '@/lifecycle';
import { place as placeVideo } from '@/page-video';
import type { PagePart } from '@/shell';
import { askRead, askSave, type Kept } from '@/store';
import type { Result } from '@/types';
import { layOut } from './layout';
import { type Notice, openNotice, type Tone } from './notice';
import { openPlaces, type Place, type Places } from './places';

type Look = Kept<'screen.look'>;

// The item's own start in `store`, for where its answer is a reason.
const START: Look = { actions: 'left', share: 0.5, helper: true };

const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';

// Whatnot's page throws out what it did not put there as it finishes
// loading. Looked for by the clock, and not at each change: a page that
// threw the screen out every time would then be kept busy without end.
const LOOK_EVERY_MS = 1000;

const nothing: Stop = () => undefined;

// The screen that stands: one at a time, for as long as its life lasts.
let standing: { readonly places: Places; readonly notice: Notice } | undefined;

/** Gives a place's element for as long as the life lasts. `styles` are the filler's own, and hold inside the screen alone. */
export function fill(life: Life, place: Place, styles?: string): Result<HTMLElement, { kind: 'taken' } | { kind: 'none' }> {
  return standing ? standing.places.fill(life, place, styles) : { ok: false, reason: { kind: 'none' } };
}

/** Shows a line in the notice, until the function it gives back is called or the life ends. */
export function notice(life: Life, tone: Tone, line: string): Stop {
  return standing ? standing.notice.say(life, tone, line) : nothing;
}

/** The line for `shell`'s list of the page's parts, before those that fill a place. */
export const screen: PagePart = (life) => {
  const layout = layOut();
  const { host, dialog } = layout;
  let look = START;
  let showing: Part | undefined;
  let unsay: Stop = nothing;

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
    dialog.showModal();
    // Chrome gives the focus to the first button: a press by habit
    // would then swap the sides.
    dialog.focus();
    showing = life.part();
    const placed = placeVideo(showing, layout.video, nothing);
    if (!placed.ok) throw new Error("Whatnot's video is placed by another than the helper's screen.");
  }

  function save(): void {
    unsay();
    unsay = nothing;
    const saved = look;
    askSave('screen.look', saved)
      .then(({ ok }) => {
        // A later choice has a save of its own to answer for it.
        if (!ok && saved === look) unsay = notices.say(life, 'fault', NOT_KEPT);
      })
      .catch(reportError);
  }

  putIn();
  const notices = openNotice(life, layout.notice);
  standing = { places: openPlaces(layout.root, layout.places), notice: notices };
  life.atEnd(() => {
    standing = undefined;
    host.remove();
  });

  life.every(LOOK_EVERY_MS, () => {
    if (host.isConnected) return;
    if (showing) lift();
    else putIn();
  });
  // A shortcut of Whatnot's must not fire from a box of the helper's.
  for (const type of ['keydown', 'keypress', 'keyup']) {
    life.listen(host, type, (event) => {
      event.stopPropagation();
    });
  }
  life.listen(layout.swap, 'keydown', (event) => {
    // Held, it swaps once.
    if (event.repeat) event.preventDefault();
  });
  life.listen(layout.swap, 'click', () => {
    look = { ...look, actions: look.actions === 'left' ? 'right' : 'left' };
    layout.put(look);
    save();
  });

  askRead('screen.look')
    .then((answer) => {
      if (life.ended) return;
      if (answer.ok) look = answer.value;
      layout.put(look);
      lift();
    })
    .catch(reportError);
};
