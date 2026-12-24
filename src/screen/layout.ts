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
  /** Where the picture is to show. */
  readonly video: HTMLElement;
  readonly swap: HTMLButtonElement;
  readonly places: Readonly<Record<Place, HTMLElement>>;
  /** Puts the two sides where these say. */
  put(sides: Sides): void;
};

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

export function layOut(): Layout {
  const places = Object.fromEntries(PLACES.map((place) => [place, emptyPlace(place)])) as Record<Place, HTMLElement>;
  const swap = document.createElement('button');
  swap.type = 'button';
  swap.textContent = 'Swap sides';

  const notice = areaOf('Notice', 'notice');
  // There before it has a line: a screen reader says what comes into it.
  notice.setAttribute('aria-live', 'polite');
  const video = areaOf('Video', 'video');
  // In the order in which Tab goes through them.
  const areas = boxOf(
    'areas',
    areaOf('Actions', 'side actions', areaOf('Status', 'status', places.status), places.run),
    video,
    areaOf('Chat', 'side chat', places.chat, places.questions),
    areaOf('Helper', 'box', places.stop, places.tools, swap),
  );

  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Whatnot-helper');
  // Escape is no way out: one that is meant for a feature's box must
  // not change the screen in the middle of a sale (D1).
  dialog.setAttribute('closedby', 'none');
  // It can have the focus, and Tab does not stop at it.
  dialog.tabIndex = -1;
  dialog.append(boxOf('sheet', notice, boxOf('rest', areas)));

  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  const styles = new CSSStyleSheet();
  styles.replaceSync(STYLES);
  root.adoptedStyleSheets = [styles];
  root.append(dialog);

  return {
    host,
    root,
    dialog,
    notice,
    video,
    swap,
    places,
    put({ actions, share }) {
      areas.dataset.actions = actions;
      areas.style.setProperty('--share', String(share));
    },
  };
}
