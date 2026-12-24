// What the tests of this module share: a stage with a life, the fake
// clock and the errors of the script's own world, and stand-ins for
// what jsdom lacks: a dialog's lift, the boxes that Chrome lays out, and
// the background part's answers.
// It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { screen } from '@/screen';

export const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';
export const DONE = { ok: true, value: null } as const;
export const because = (kind: string) => ({ ok: false, reason: { kind } }) as const;
export const looks = (actions: 'left' | 'right', share = 0.5, helper = true) => ({ actions, share, helper });

type Asked = { kind: string; [field: string]: unknown };

export type Stage = {
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** What the background part gives to each kind of ask: an answer, or a promise of one. */
  answers: { read: unknown; save: unknown };
  /** Every ask that was sent. */
  asked: Asked[];
  /** The errors that reached the `error` event since it was last asked. */
  errors(): unknown[];
};

function standInForDialog(): void {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      if (this.hasAttribute('open') || !this.isConnected) throw new DOMException('refused as Chrome does', 'InvalidStateError');
      this.setAttribute('open', '');
    },
    close(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      // Said later, as Chrome does, when it may be lifted again.
      queueMicrotask(() => this.dispatchEvent(new Event('close')));
    },
  });
}

// The window of these tests: the video is 500 px of it wide, and the
// least that a side gets is 360, as styles.ts has it.
const WINDOW_PX = 1500;
const VIDEO_PX = 500;
const LEAST_PX = 360;

/** Has the areas and the video's place lie as Chrome lays them out. */
function standInForBoxes(): void {
  Object.assign(HTMLElement.prototype, { setPointerCapture: () => undefined });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function boxOf(this: HTMLElement) {
    if (this.matches('.areas')) return new DOMRect(0, 0, WINDOW_PX, 900);
    const areas = this.closest<HTMLElement>('.areas');
    if (!areas || !this.matches('.video')) return new DOMRect();
    const free = WINDOW_PX - VIDEO_PX;
    const actions = Math.min(Math.max(free * Number(areas.style.getPropertyValue('--share')), LEAST_PX), free - LEAST_PX);
    return new DOMRect(areas.dataset.actions === 'left' ? actions : free - actions, 0, VIDEO_PX, 900);
  });
}

/** An empty page and the fake clock for each test. An error no test asked for fails it. */
export function useStage(): Stage {
  let seen: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    answers: { read: undefined, save: undefined },
    asked: [],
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
    standInForDialog();
    standInForBoxes();
    document.body.replaceChildren();
    stage.answers = { read: { ok: true, value: looks('left') }, save: DONE };
    stage.asked = [];
    vi.stubGlobal('chrome', {
      runtime: {
        sendMessage: (asked: Asked) => {
          stage.asked.push(asked);
          return Promise.resolve(asked.kind === 'store.read' ? stage.answers.read : stage.answers.save);
        },
      },
    });
    stage.another().life.listen(window, 'error', (event) => {
      event.preventDefault();
      seen.push(event.error);
    });
  });
  afterEach(() => {
    // The one that hears the errors is the first set, and the last to end.
    for (const end of ends.reverse()) end();
    ends = [];
    vi.useRealTimers();
    expect(stage.errors()).toEqual([]);
    expect(hosts()).toEqual([]);
  });
  return stage;
}

/** Lets every answer that is ready come in. The clock stays. */
export async function settled(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

/** Starts the part in a life of its own, and lets it have its answer. */
export async function started(stage: Stage): Promise<{ life: Life; end: Stop }> {
  const one = stage.another();
  screen(one.life, new URL(location.href));
  await settled();
  return one;
}

/** The helper's own elements at the page's root. */
export const hosts = (): Element[] => [...document.documentElement.children].filter((element) => element !== document.head && element !== document.body);

function inside(): ShadowRoot {
  const root = hosts()[0]?.shadowRoot;
  if (!root) throw new Error('no element of the helper is in the page');
  return root;
}
export const sheets = (): CSSStyleSheet[] => [...inside().adoptedStyleSheets];
const dialog = (): HTMLDialogElement | null => inside().querySelector('dialog');
export const isLifted = (): boolean => dialog()?.hasAttribute('open') === true;
/** Closes the screen, as a hand that is not the helper's may. */
export const closeByAnother = (): void => dialog()?.close();

function area(name: string): Element {
  const found = inside().querySelector(`[aria-label="${name}"]`);
  if (!found) throw new Error(`no area ${name}`);
  return found;
}
/** Whether that area holds the element. */
export const holds = (name: string, element: Element): boolean => area(name).contains(element);
/** The lines of the notice, each with what it is to a screen reader. */
export const lines = (): [string | null, string][] => [...area('Notice').children].map((line) => [line.getAttribute('role'), line.textContent]);
/** How the area that holds the lines is said to a screen reader. */
export const saidHow = (): string | null => area('Notice').getAttribute('aria-live');
export const markup = (): Element[] => [...area('Notice').children].flatMap((line) => [...line.children]);
export const actionsSide = (): string | null => inside().querySelector('[data-actions]')?.getAttribute('data-actions') ?? null;

function button(words: string): HTMLButtonElement {
  const found = [...inside().querySelectorAll('button')].find(({ textContent }) => textContent === words);
  if (!found) throw new Error(`no button ${words}`);
  return found;
}
export const swapSides = (): void => {
  button('Swap sides').click();
};
/** Presses the switch, whose word says which screen shows. */
export const toWhatnot = (): void => {
  button('Whatnot (F2)').click();
};
export const toHelper = (): void => {
  button('Helper (F2)').click();
};
/** Presses the switch's key, with what else is held. */
export function pressKey(held: KeyboardEventInit = {}): void {
  const how = { key: 'F2', code: 'F2', bubbles: true, ...held };
  document.body.dispatchEvent(new KeyboardEvent('keydown', how));
  document.body.dispatchEvent(new KeyboardEvent('keyup', how));
}

function handle(): HTMLElement {
  const found = inside().querySelector<HTMLElement>('[role="separator"]');
  if (!found) throw new Error('no handle');
  return found;
}
/** Where the middle of the video's place is. The window's own is at 750. */
export function middle(): number {
  const { left, width } = area('Video').getBoundingClientRect();
  return left + width / 2;
}
/** What the mouse does on the video's place. */
export function mouse(type: string, clientX: number, how: PointerEventInit = {}): void {
  handle().dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX, ...how }));
}
/** Presses a key, or lets it go, with the focus on the video's place. */
export function keyOnVideo(type: 'keydown' | 'keyup', key: string, how: KeyboardEventInit = {}): void {
  handle().dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true, ...how }));
}
