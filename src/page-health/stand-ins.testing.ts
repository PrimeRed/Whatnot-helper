// What the tests of this module share: a stage with a life, the fake
// clock and the errors of the script's own world, and a made-up page
// with places in it. It is this module's own: no other may import it.
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { type Health, health } from '@/page-health';

export type Stage = {
  /** The life that a reader would be started with. */
  life: Life;
  /** A life of its own, and what ends it. */
  another(): { life: Life; end: Stop };
  /** The errors that reached the `error` event since it was last asked. */
  errors(): unknown[];
};

/** An empty page, the fake clock and a new life for each test. An error no test asked for fails it. */
export function useStage(): Stage {
  let seen: unknown[] = [];
  let ends: Stop[] = [];
  const stage: Stage = {
    life: undefined as never,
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
    document.body.replaceChildren();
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
  });
  return stage;
}

/** A turn of the script, after which the page's word has come. The clock stays. */
export async function turn(): Promise<void> {
  await Promise.resolve();
}

/** Puts an element with that role into the page. */
export function put(role: string, text = ''): HTMLElement {
  const element = document.createElement('div');
  element.setAttribute('role', role);
  element.textContent = text;
  document.body.append(element);
  return element;
}

/** A finder of one place, by its role. */
export const byRole = (role: string) => (page: Document) => ({ place: page.querySelectorAll(`[role="${role}"]`) });

/** Everything `health` hands on from now, the first call's among it. */
export function hearHealth(life: Life): { events: Health[]; last: () => Health | undefined; stop: Stop } {
  const events: Health[] = [];
  const stop = health(life, (event) => {
    events.push(event);
  });
  return { events, last: () => events.at(-1), stop };
}

export const WELL: Health = { kind: 'health', off: [], line: '' };
export const CHAT_OFF: Health = {
  kind: 'health',
  off: ['chat'],
  line: "Off: the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.",
};
