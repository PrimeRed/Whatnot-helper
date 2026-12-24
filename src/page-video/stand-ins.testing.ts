// What the tests of this module share: a stage with a life, the fake
// clock and the errors of the script's own world, a page with `video`s
// in it, and stand-ins for what jsdom lacks: the lift, a box and a
// picture's sizes. It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { type Health, health } from '@/page-health';
import { place, type Video } from '@/page-video';

export type Stage = {
  /** The life that a caller would be started with. */
  life: Life;
  /** The helper's place for the picture. */
  into: HTMLElement;
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** The errors that reached the `error` event since it was last asked. */
  errors(): unknown[];
};

export type Box = { left: number; top: number; width: number; height: number };
const PAGE_BOX: Box = { left: 10, top: 60, width: 360, height: 640 };
export const PLACE: Box = { left: 700, top: 0, width: 534.375, height: 950 };

// The stand-in for Chrome's top layer, and for the boxes of the elements.
const lifted = new Set<Element>();
const boxes = new Map<Element, Box>();
/** What the lift does in the test's Chrome: it may refuse, or put the picture elsewhere. */
export const chrome = { refuses: false, misplaces: false };

const isLifted = (element: Element) => lifted.has(element) && element.isConnected && element.hasAttribute('popover');

function boxOf(element: Element): Box {
  if (!isLifted(element)) return boxes.get(element) ?? PAGE_BOX;
  // As the sheets that the page has adopted say.
  const style = getComputedStyle(element);
  const px = (value: string) => (/^[\d.-]+px$/.test(value) ? Number.parseFloat(value) : 0);
  const box = { left: px(style.left), top: px(style.top), width: px(style.width), height: px(style.height) };
  return chrome.misplaces ? { ...box, left: box.left + 3 } : box;
}

export function setBox(element: Element, box: Partial<Box>): void {
  boxes.set(element, { ...boxOf(element), ...box });
}

function standIn(): void {
  lifted.clear();
  boxes.clear();
  Object.assign(chrome, { refuses: false, misplaces: false });
  // The one selector that the module asks an element about.
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
    if (selector !== ':popover-open') throw new Error(`the stand-in knows no ${selector}`);
    return isLifted(this);
  });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const { left, top, width, height } = boxOf(this);
    return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => '' };
  });
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      if (chrome.refuses) throw new DOMException('refused by the test', 'InvalidStateError');
      if (!this.isConnected || !this.hasAttribute('popover')) throw new DOMException('no popover', 'NotSupportedError');
      lifted.add(this);
    },
    hidePopover(this: HTMLElement) {
      if (!this.hasAttribute('popover')) throw new DOMException('no popover', 'NotSupportedError');
      lifted.delete(this);
    },
  });
}

/** A page with nothing but the place, the fake clock and a new life for each test. An error no test asked for fails it. */
export function useStage(): Stage {
  let seen: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    life: undefined as never,
    into: undefined as never,
    another() {
      let life: Life | undefined;
      const end = start((given) => {
        life = given;
      });
      ends.push(end);
      if (life === undefined) throw new Error('`start` gave no life');
      return { life, end };
    },
    errors() {
      const taken = seen;
      seen = [];
      return taken;
    },
  };
  beforeEach(() => {
    vi.useFakeTimers();
    standIn();
    stage.into = document.createElement('div');
    document.body.replaceChildren(stage.into);
    boxes.set(stage.into, PLACE);
    stage.another().life.listen(window, 'error', (event) => {
      event.preventDefault();
      seen.push(event.error);
    });
    stage.life = stage.another().life;
  });
  afterEach(() => {
    // The one that hears the errors is the first set, and the last to end.
    for (const end of ends.reverse()) end();
    ends = [];
    vi.useRealTimers();
    expect(stage.errors()).toEqual([]);
    expect(document.adoptedStyleSheets).toEqual([]);
  });
  return stage;
}

/** A turn of the script, after which the page's word has come. The clock stays. */
export async function turn(): Promise<void> {
  await Promise.resolve();
}

/** Has the next frame drawn. */
export function frame(): void {
  vi.advanceTimersToNextFrame();
}

/** Puts a `video` into the page, with a picture of that size: none where not said. */
export function putVideo(wide = 0, high = 0): HTMLVideoElement {
  const video = document.createElement('video');
  setPicture(video, wide, high);
  document.body.append(video);
  return video;
}

export function setPicture(video: HTMLVideoElement, wide: number, high: number): void {
  Object.defineProperties(video, {
    videoWidth: { value: wide, configurable: true },
    videoHeight: { value: high, configurable: true },
  });
}

export const NOT_PLACED: Video = { kind: 'video', placed: false, wide: 0, high: 0 };
export const placed = (wide: number, high: number): Video => ({ kind: 'video', placed: true, wide, high });

/** Places the picture, and keeps all that `hear` is told. */
export function placeIn(life: Life, into: Element): { events: Video[]; stop: Stop } {
  const events: Video[] = [];
  const answer = place(life, into, (event) => {
    events.push(event);
  });
  if (!answer.ok) throw new Error('the place is taken');
  return { events, stop: answer.value };
}

/** Whether the element is lifted, and at that box. */
export function standsAt(element: Element, box: Partial<Box>): boolean {
  const now: Box = boxOf(element);
  return isLifted(element) && Object.entries(box).every(([side, px]) => now[side as keyof Box] === px);
}

/** Asserts that nothing of the helper's is on the element or among the page's sheets. */
export function expectBare(video: Element, attributes: string[] = []): void {
  expect(video.getAttributeNames()).toEqual(attributes);
  expect(isLifted(video)).toBe(false);
  expect(document.adoptedStyleSheets).toEqual([]);
}

/** Every list of parts that `health` hands on from now. */
export function hearOff(life: Life): Health['off'][] {
  const heard: Health['off'][] = [];
  health(life, ({ off }) => {
    heard.push(off);
  });
  return heard;
}
