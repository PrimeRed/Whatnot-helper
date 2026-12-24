// The part of the page's script that shows the helper's screen, and
// what the features ask of it while it stands.
import type { Life, Stop } from '@/lifecycle';
import type { PagePart } from '@/shell';
import { askRead, askSave, type Kept } from '@/store';
import type { Result } from '@/types';
import { openDrag } from './drag';
import { keepKeysIn, openKeys, pressOnce } from './keys';
import { layOut } from './layout';
import { openLift } from './lift';
import { type Notice, openNotice, type Tone } from './notice';
import { openPlaces, type Place, type Places } from './places';
import { hand, type Hear, openTold, type Told } from './shows';

type Look = Kept<'screen.look'>;

// The item's own start in `store`, for where its answer is a reason.
const START: Look = { actions: 'left', share: 0.5, helper: true };

const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';

const nothing: Stop = () => undefined;

// The screen that stands: one at a time, for as long as its life lasts.
let standing: { readonly host: Element; readonly places: Places; readonly notice: Notice; readonly told: Told } | undefined;

/** Gives a place's element for as long as the life lasts. `styles` are the filler's own, and hold inside the screen alone. */
export function fill(life: Life, place: Place, styles?: string): Result<HTMLElement, { kind: 'taken' } | { kind: 'none' }> {
  return standing ? standing.places.fill(life, place, styles) : { ok: false, reason: { kind: 'none' } };
}

/** Shows a line in the notice, until the function it gives back is called or the life ends. */
export function notice(life: Life, tone: Tone, line: string): Stop {
  return standing ? standing.notice.say(life, tone, line) : nothing;
}

/** Hands `hear` which screen shows, at once and at each switch, until the function it gives back is called or the life ends. */
export function shows(life: Life, hear: Hear): Stop {
  if (standing) return standing.told.add(life, hear);
  if (life.ended) return nothing;
  // With no screen of the helper's, it is Whatnot's own.
  hand(hear, false);
  return nothing;
}

/** This module's one element in Whatnot's page, while it stands. */
export function own(): readonly Element[] {
  return standing ? [standing.host] : [];
}

/** The line for `shell`'s list of the page's parts, before those that fill a place. */
export const screen: PagePart = (life) => {
  const layout = layOut();
  // How it stands: Whatnot's own screen shows until `store` has answered.
  let look: Look = { ...START, helper: false };
  // What the seller chose before that, which goes over what was kept.
  let early: Partial<Look> = {};
  let answered = false;
  let unsay: Stop = nothing;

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

  function choose(choice: Partial<Look>): void {
    look = { ...look, ...choice };
    // Until what was kept is known, a save would write over it.
    if (answered) save();
    else early = { ...early, ...choice };
  }

  function turn(): void {
    drag.letGo();
    const helper = !look.helper;
    if (helper) lift.up(false);
    else lift.down();
    choose({ helper });
    told.tell(helper);
  }

  // A press may lift the screen before the answer has come.
  layout.put(look);
  const lift = openLift(life, layout, turn);
  const notices = openNotice(life, layout.notice);
  const told = openTold();
  standing = { host: layout.host, places: openPlaces(layout.root, layout.places), notice: notices, told };
  life.atEnd(() => {
    standing = undefined;
  });

  const drag = openDrag(life, layout, () => look, (share) => {
    choose({ share });
  });
  const keys = openKeys(life, turn);
  keepKeysIn(life, layout.host);
  for (const button of [layout.turn, layout.swap]) pressOnce(life, button);
  life.listen(layout.turn, 'click', (event) => {
    // A press by key counts no clicks.
    if (event.detail === 0) keys.spend();
    turn();
  });
  life.listen(layout.swap, 'click', () => {
    drag.letGo();
    choose({ actions: look.actions === 'left' ? 'right' : 'left' });
    layout.put(look);
  });

  askRead('screen.look')
    .then((answer) => {
      if (life.ended) return;
      drag.letGo();
      const before = look.helper;
      answered = true;
      look = { ...(answer.ok ? answer.value : START), ...early };
      layout.put(look);
      if (look.helper && !before) {
        lift.up(true);
        told.tell(true);
      }
      if (Object.keys(early).length > 0) save();
    })
    .catch(reportError);
};
