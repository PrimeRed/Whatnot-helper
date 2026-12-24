// The lift: Chrome draws the `video` above everything on the page, at
// the box of the helper's place, and the element stays where it is. It
// takes two attributes and one sheet of styles, and nothing else.
import type { Picture } from './picture';

const MARK = 'data-whatnot-helper-video';
const OPEN = ':popover-open';
// Chrome rounds a box to a part of a pixel of its own.
const NEAR_PX = 0.5;

export type Lifted = {
  /** Puts right what no longer stands: the lift, or the box. Throws where that fails. */
  hold(): void;
  /** Leaves the element as the page has it. */
  undo(): void;
};

/** Lifts the picture to the box of `into`. Where that does not hold it is undone, and throws. */
export function lift(picture: Picture, into: Element): Lifted {
  // To lift it by an attribute of the page's own would end what the page does with it.
  if (picture.hasAttribute('popover')) throw new Error("Whatnot's video bears a popover of the page's own: it is left as it is.");
  const sheet = new CSSStyleSheet();

  const isAtPlace = () => picture.matches(OPEN) && isNear(picture.getBoundingClientRect(), into.getBoundingClientRect());

  function raise(): void {
    if (!picture.hasAttribute(MARK)) picture.setAttribute(MARK, '');
    if (picture.getAttribute('popover') !== 'manual') picture.setAttribute('popover', 'manual');
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    sheet.replaceSync(rule(into.getBoundingClientRect()));
    if (!picture.matches(OPEN)) picture.showPopover();
    if (!isAtPlace()) throw new Error("Whatnot's video does not come to stand in its place.");
  }

  function undo(): void {
    if (picture.matches(OPEN)) picture.hidePopover();
    picture.removeAttribute('popover');
    picture.removeAttribute(MARK);
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
  }

  try {
    raise();
  } catch (error) {
    undo();
    throw error;
  }
  return {
    hold() {
      // Taken out of the page, it is `page-health`'s to call lost.
      if (picture.isConnected && !isAtPlace()) raise();
    },
    undo,
  };
}

function isNear(a: DOMRect, b: DOMRect): boolean {
  return (['left', 'top', 'width', 'height'] as const).every((side) => Math.abs(a[side] - b[side]) < NEAR_PX);
}

// In a layer, what is marked important wins over the page's own that
// is, however closely that names the element; but for its `style`.
const rule = ({ left, top, width, height }: DOMRect) => `@layer whatnot-helper {
  [${MARK}] {
    position: fixed !important;
    inset: auto !important;
    left: ${String(left)}px !important;
    top: ${String(top)}px !important;
    box-sizing: border-box !important;
    width: ${String(width)}px !important;
    height: ${String(height)}px !important;
    min-width: 0 !important;
    min-height: 0 !important;
    max-width: none !important;
    max-height: none !important;
    margin: 0 !important;
    border: 0 !important;
    padding: 0 !important;
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    filter: none !important;
    mask: none !important;
    mix-blend-mode: normal !important;
    transform: none !important;
    translate: none !important;
    rotate: none !important;
    scale: none !important;
    clip-path: none !important;
    border-radius: 0 !important;
    background: none !important;
    object-fit: contain !important;
    object-position: center !important;
    pointer-events: none !important;
    transition: none !important;
    animation: none !important;
  }
}`;
