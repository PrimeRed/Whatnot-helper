// What the tests of this module share: the page's things that jsdom
// lacks, a count of all that is set, and one row for each of the
// eight things. It is this module's own: no other may import it.
import { vi } from 'vitest';
import type { Life, Stop } from '@/lifecycle';

/** A target that knows how many listeners it has. */
export class Counted extends EventTarget {
  /** Each listener, by whether it hears first: Chrome keeps the two apart. */
  private readonly first = new Set<unknown>();
  private readonly plain = new Set<unknown>();

  get size(): number {
    return this.first.size + this.plain.size;
  }

  private among(how?: AddEventListenerOptions | boolean): Set<unknown> {
    return (typeof how === 'object' ? how.capture : how) === true ? this.first : this.plain;
  }

  override addEventListener(...how: Parameters<EventTarget['addEventListener']>): void {
    this.among(how[2]).add(how[1]);
    super.addEventListener(...how);
  }

  override removeEventListener(...how: Parameters<EventTarget['removeEventListener']>): void {
    this.among(how[2]).delete(how[1]);
    super.removeEventListener(...how);
  }
}

type Seen<Entry> = (entries: Entry[]) => void;

/** What stands in for the page's own things in one test. */
export class Page {
  /** Whatever is watched by an observer, by that observer. */
  readonly watched = new Map<object, unknown>();
  readonly idlers = new Map<number, () => void>();
  /** What the observers were asked for, beside the element. */
  readonly asked: unknown[] = [];
  readonly navigation = new Counted();
  readonly target = new Counted();
  readonly node = document.createElement('div');
  readonly sizes = new Map<object, Seen<ResizeObserverEntry>>();
  readonly sights = new Map<object, Seen<IntersectionObserverEntry>>();

  constructor() {
    const { watched, idlers, asked, sizes, sights } = this;
    const Mutations = MutationObserver;
    vi.stubGlobal('navigation', this.navigation);
    vi.stubGlobal('MutationObserver', class extends Mutations {
      override observe(node: Node, what?: MutationObserverInit) {
        watched.set(this, node);
        super.observe(node, what);
      }
      override disconnect() {
        watched.delete(this);
        super.disconnect();
      }
    });
    vi.stubGlobal('ResizeObserver', class {
      constructor(private readonly handler: Seen<ResizeObserverEntry>) {}
      observe(element: Element) {
        watched.set(this, element);
        sizes.set(this, this.handler);
      }
      disconnect() {
        watched.delete(this);
        sizes.delete(this);
      }
    });
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private readonly handler: Seen<IntersectionObserverEntry>, options: unknown) {
        asked.push(options);
      }
      observe(element: Element) {
        watched.set(this, element);
        sights.set(this, this.handler);
      }
      disconnect() {
        watched.delete(this);
        sights.delete(this);
      }
    });
    let last = 0;
    vi.stubGlobal('requestIdleCallback', (handler: () => void) => {
      last += 1;
      idlers.set(last, handler);
      return last;
    });
    vi.stubGlobal('cancelIdleCallback', (id: number) => idlers.delete(id));
  }

  /** How much is set in the page, by whomever: this module's own watch too. */
  set(): number {
    return vi.getTimerCount() + this.watched.size + this.idlers.size + this.navigation.size + this.target.size;
  }

  idle(): void {
    for (const [id, handler] of [...this.idlers]) {
      this.idlers.delete(id);
      handler();
    }
  }
}

/** Another address without a reload, of which jsdom says no word. */
export const move = (to: string): void => {
  history.pushState(null, '', to);
};

/** This module's own watch in a page: its look once a second, and Chrome's word. */
export const OWN = 2;

/** How long the two timers of the table take: less than the module's own look. */
export const SOON = 100;

type Thing = {
  name: string;
  /** Sets it, with a time for the two timers. */
  set: (life: Life, page: Page, handler: () => void, ms?: number) => Stop;
  /** Makes happen what its handler waits for. */
  happen: (page: Page) => unknown;
};

/** The eight things. */
export const THINGS: Thing[] = [
  {
    name: 'listen',
    set: (life, page, handler) => life.listen(page.target, 'tick', handler),
    happen: (page) => page.target.dispatchEvent(new Event('tick')),
  },
  {
    name: 'watch',
    set: (life, page, handler) => life.watch(page.node, { childList: true }, handler),
    // An observer is told once the code that made the change is done.
    happen: async (page) => {
      page.node.append('more');
      await Promise.resolve();
    },
  },
  {
    name: 'sized',
    set: (life, page, handler) => life.sized(page.node, handler),
    happen: (page) => {
      for (const handler of [...page.sizes.values()]) handler([]);
    },
  },
  {
    name: 'seen',
    set: (life, page, handler) => life.seen(page.node, handler),
    happen: (page) => {
      for (const handler of [...page.sights.values()]) handler([]);
    },
  },
  {
    name: 'after',
    set: (life, _page, handler, ms = SOON) => life.after(ms, handler),
    happen: () => vi.advanceTimersByTime(SOON),
  },
  {
    name: 'every',
    set: (life, _page, handler, ms = SOON) => life.every(ms, handler),
    happen: () => vi.advanceTimersByTime(SOON),
  },
  {
    name: 'frame',
    set: (life, _page, handler) => life.frame(handler),
    happen: () => vi.advanceTimersToNextFrame(),
  },
  {
    name: 'idle',
    set: (life, _page, handler) => life.idle(handler),
    happen: (page) => {
      page.idle();
    },
  },
];

type Started = { life: Life; address: URL };

/**
 * Starts a copy, and keeps each life and address that `each` was
 * called with. `stop` is what `start` gave back.
 */
export function run(start: typeof import('@/lifecycle').start, place?: (address: URL) => string) {
  const lives: Started[] = [];
  const stop = start((life, address) => lives.push({ life, address }), place);
  return {
    lives,
    stop,
    /** The life of the moment. */
    get life(): Life {
      const last = lives.at(-1);
      if (last === undefined) throw new Error('no life was started');
      return last.life;
    },
  };
}
