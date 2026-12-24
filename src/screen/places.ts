// The places: a closed list, each an element that one feature fills for
// as long as its life lasts.
import type { Life } from '@/lifecycle';
import type { Result } from '@/types';

/** Every place there is. A module that needs one more adds it here, and to the layout. */
export const PLACES = ['status', 'run', 'chat', 'questions', 'stop', 'tools'] as const;
export type Place = (typeof PLACES)[number];

export type Places = {
  /** Gives that place's element, and takes the filler's styles into the shadow root. */
  fill(life: Life, place: Place, styles?: string): Result<HTMLElement, { kind: 'taken' }>;
};

/** An empty place, as the layout puts it into its area. */
export function emptyPlace(place: Place): HTMLElement {
  const element = document.createElement('div');
  element.dataset.place = place;
  return element;
}

/** Hands out the places that lie in `root`, each to one filler at a time. */
export function openPlaces(root: ShadowRoot, elements: Readonly<Record<Place, HTMLElement>>): Places {
  const now = { ...elements };
  const filled = new Set<Place>();

  return {
    fill(life, place, styles) {
      if (filled.has(place)) return { ok: false, reason: { kind: 'taken' } };
      filled.add(place);
      const element = now[place];
      const sheet = new CSSStyleSheet();
      if (styles !== undefined) {
        sheet.replaceSync(styles);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      }
      life.atEnd(() => {
        // Another element in its stead: nothing that the filler did to
        // the old one, or still does, reaches the next filler's.
        now[place] = emptyPlace(place);
        element.replaceWith(now[place]);
        root.adoptedStyleSheets = root.adoptedStyleSheets.filter((other) => other !== sheet);
        filled.delete(place);
      });
      return { ok: true, value: element };
    },
  };
}
