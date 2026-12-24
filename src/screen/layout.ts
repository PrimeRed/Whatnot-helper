// The one element that the helper puts at the page's root, and all that
// is drawn in it but what the features draw. How each area lies is in
// styles.ts.
import { emptyPlace, type Place, PLACES } from './places';
import { STYLES } from './styles';

/** Which side the actions sit on, and their share of what the video leaves. */
export type Sides = { readonly actions: 'left' | 'right'; readonly share: number };

export type Layout = {
  /** The helper's one element. It is not in the page yet. */
  readonly host: HTMLElement;
  readonly root: ShadowRoot;
  readonly dialog: HTMLDialogElement;
  readonly notice: HTMLElement;
  /** All under the notice: the two sides, the video's place between them and the box. */
  readonly areas: HTMLElement;
  /** Where the picture is to show. */
  readonly video: HTMLElement;
  /** What fills that place, and hears the seller take hold of the picture. */
  readonly handle: HTMLElement;
  /** The switch between the two screens. */
  readonly turn: HTMLButtonElement;
  readonly swap: HTMLButtonElement;
  readonly places: Readonly<Record<Place, HTMLElement>>;
  /** Puts the two sides where these say. */
  readonly put: (sides: Sides) => void;
  /** Draws the notice and the box on the helper's screen, or in the corner of Whatnot's own. */
  readonly drawOn: (screen: 'helper' | 'whatnot') => void;
};

// Each says where it takes the seller, and shows its key.
const TO_WHATNOT = 'Whatnot (F2)';
const TO_HELPER = 'Helper (F2)';

/** An area, with its name for a screen reader. */
function areaOf(name: string, className: string, ...inside: HTMLElement[]): HTMLElement {
  const area = document.createElement('section');
  area.className = className;
  area.setAttribute('aria-label', name);
  area.append(...inside);
  return area;
}

function boxOf(className: string, ...inside: HTMLElement[]): HTMLElement {
  const box = document.createElement('div');
  box.className = className;
  box.append(...inside);
  return box;
}

function buttonOf(className: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  return button;
}

/** The picture as a handle: what divides the two sides, and moves. */
function handleOf(): HTMLElement {
  const handle = document.createElement('div');
  handle.className = 'handle';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'vertical');
  handle.setAttribute('aria-label', 'Video. The left and right arrows move it, Enter centres it.');
  return handle;
}

export function layOut(): Layout {
  const places = Object.fromEntries(PLACES.map((place) => [place, emptyPlace(place)])) as Record<Place, HTMLElement>;
  const turn = buttonOf('turn');
  const swap = buttonOf('swap');
  swap.textContent = 'Swap sides';

  const notice = areaOf('Notice', 'notice');
  // There before it has a line: a screen reader says what comes into it.
  notice.setAttribute('aria-live', 'polite');
  const handle = handleOf();
  const video = areaOf('Video', 'video', handle);
  const box = areaOf('Helper', 'box', boxOf('row', places.stop, places.tools, turn, swap));
  // The box comes after them: in the order in which Tab goes through all.
  const areas = boxOf(
    'areas',
    areaOf('Actions', 'side actions', areaOf('Status', 'status', places.status), places.run),
    video,
    areaOf('Chat', 'side chat', places.chat, places.questions),
  );

  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Whatnot-helper');
  // Escape is no way out: one that is meant for a feature's box must
  // not change the screen in the middle of a sale (D1).
  dialog.setAttribute('closedby', 'none');
  // It can have the focus, and Tab does not stop at it.
  dialog.tabIndex = -1;
  const sheet = boxOf('sheet', boxOf('rest', areas));
  dialog.append(sheet);
  // What shows on Whatnot's own screen.
  const corner = boxOf('corner');

  function drawOn(screen: 'helper' | 'whatnot'): void {
    const onHelper = screen === 'helper';
    if (onHelper) {
      sheet.prepend(notice);
      areas.append(box);
    } else {
      corner.append(notice, box);
    }
    turn.textContent = onHelper ? TO_WHATNOT : TO_HELPER;
    // It is as wide under either word (styles.ts).
    turn.dataset.other = onHelper ? TO_HELPER : TO_WHATNOT;
  }
  drawOn('whatnot');

  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  const styles = new CSSStyleSheet();
  styles.replaceSync(STYLES);
  root.adoptedStyleSheets = [styles];
  root.append(corner, dialog);

  return {
    host,
    root,
    dialog,
    notice,
    areas,
    video,
    handle,
    turn,
    swap,
    places,
    put({ actions, share }) {
      areas.dataset.actions = actions;
      areas.style.setProperty('--share', String(share));
      handle.setAttribute('aria-valuenow', String(Math.round(share * 100)));
      // The box takes the foot of whichever side is on the left.
      box.style.setProperty('--left', String(actions === 'left' ? share : 1 - share));
    },
    drawOn,
  };
}
