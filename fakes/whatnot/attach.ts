// The fake's answers to a browser context, and what it keeps for each
// of its tabs. The page draws itself from what it is given here.
import type { BrowserContext, Page, Request, Route } from '@playwright/test';
import { addresses, host, planted } from './addresses';
import { remade, removed, renamed, restored, unchanged, type Changes, type Part } from './changes';
import { files, pageFor, type Told } from './files';
import { checkMake, type Make } from './make';
import { standard, type Show } from './show';
import { check, standAt } from './stand';

export type Options = {
  /** The show that plays: `standard` where not said. */
  readonly show?: Show;
  /** The picture's width; it is upright, 9 to 16. 1080 where not said. */
  readonly picture?: 1080 | 720;
  /** What the live screen is drawn from: the hand-made one where not said. */
  readonly make?: Make;
};

/** One tab's fake. Each move and change holds from its call on, through a reload too. */
export type Tab = {
  /** Where the tab's show is, in milliseconds from its start. */
  now(): number;
  /** Moves the show forward to a time, with all that happens up to and at it. */
  to(ms: number): Promise<void>;
  /** Every class name and id is another, from the next set of names. */
  rename(): Promise<void>;
  /** Takes the part out of the page, until its `restore`. */
  remove(part: Part): Promise<void>;
  /** Makes the part anew from plain elements, until its `restore`. */
  remake(part: Exclude<Part, 'video'>): Promise<void>;
  /** The part is again as the page first made it. */
  restore(part: Part): Promise<void>;
};

export type Fake = {
  /** That tab's fake, whether the tab is opened yet or not. */
  tab(page: Page): Tab;
  /** Each address asked for that the fake does not answer for, in order. */
  refused(): string[];
};

/** What the fake keeps for a tab. */
type Kept = { readonly now: number; readonly changes: Changes };

const attached = new WeakSet<BrowserContext>();

/** Puts the fake in a context's way out, once, before a tab opens a whatnot.com address. */
export async function attach(context: BrowserContext, { show = standard, picture = 1080, make }: Options = {}): Promise<Fake> {
  if (attached.has(context)) throw new Error('The fake Whatnot is attached to this context already: attach it once, and use what that gave.');
  check(show);
  if (make) checkMake(make);
  attached.add(context);

  const kept = new WeakMap<Page, Kept>();
  const refused: string[] = [];
  const keptOf = (page: Page | null): Kept => (page && kept.get(page)) ?? { now: 0, changes: unchanged };
  const toldOf = ({ now, changes }: Kept): Told => ({ stand: standAt(show, now), changes });

  async function answer(route: Route): Promise<void> {
    const request = route.request();
    const address = request.url();
    if (new URL(address).origin !== host) {
      refused.push(address);
      await route.abort('blockedbyclient');
      return;
    }
    const file = files().get(address);
    if (file) {
      await route.fulfill(file);
    } else if (opensTab(request)) {
      await route.fulfill(pageFor({ ...addresses, picture, planted, make, told: toldOf(keptOf(tabOf(request))) }));
    } else {
      await route.fulfill({ status: 404, contentType: 'text/plain', body: 'The fake Whatnot has nothing here.' });
    }
  }
  // Only the network's own addresses: an extension's pages are Chrome's to give.
  await context.route((url) => url.protocol === 'https:' || url.protocol === 'http:', answer);

  // Kept at once, so that a tab opened later is given it with its page.
  async function tell(page: Page, next: Partial<Kept>): Promise<void> {
    const now = { ...keptOf(page), ...next };
    kept.set(page, now);
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate((told) => window.fakeWhatnot?.(told), toldOf(now));
  }

  return {
    tab(page) {
      if (page.context() !== context) throw new Error("This tab is of another context than the fake's.");
      const change = (changed: (from: Changes) => Changes) => tell(page, { changes: changed(keptOf(page).changes) });
      return {
        now: () => keptOf(page).now,
        async to(ms) {
          const { now } = keptOf(page);
          if (!Number.isFinite(ms) || ms < now) throw new Error(`The show moves only forward: it is at ${String(now)}, and cannot go to ${String(ms)}.`);
          await tell(page, { now: ms });
        },
        rename: () => change(renamed),
        remove: (part) => change((from) => removed(from, part)),
        remake: (part) => change((from) => remade(from, part)),
        restore: (part) => change((from) => restored(from, part)),
      };
    },
    refused: () => [...refused],
  };
}

/** The tab that asks, or null where Playwright cannot name it yet. */
function tabOf(request: Request): Page | null {
  try {
    return request.frame().page();
  } catch {
    // A tab that a page opened asks before Playwright knows it, and so
    // before a test can have told it anything.
    return null;
  }
}

/** Whether a tab opens the address, and not a frame inside its page or a script. */
function opensTab(request: Request): boolean {
  if (!request.isNavigationRequest()) return false;
  const page = tabOf(request);
  return page === null || request.frame() === page.mainFrame();
}
