// The fake's answers to a browser context, and what it keeps for each
// of its tabs. The page draws itself from what it is given here.
import type { BrowserContext, Page, Request, Route } from '@playwright/test';
import { addresses, host, planted } from './addresses';
import { remade, removed, renamed, restored, unchanged, type Changes, type Part } from './changes';
import { files, pageFor } from './files';
import { standard } from './show';

export type Options = {
  /** The picture's width; it is upright, 9 to 16. 1080 where not said. */
  readonly picture?: 1080 | 720;
};

/** One tab's fake. Each change holds from its call on, through a reload too. */
export type Tab = {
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

const attached = new WeakSet<BrowserContext>();

/** Puts the fake in a context's way out, once, before a tab opens a whatnot.com address. */
export async function attach(context: BrowserContext, { picture = 1080 }: Options = {}): Promise<Fake> {
  if (attached.has(context)) throw new Error('The fake Whatnot is attached to this context already: attach it once, and use what that gave.');
  attached.add(context);

  const told = new WeakMap<Page, Changes>();
  const refused: string[] = [];
  const changesOf = (page: Page | null) => (page && told.get(page)) ?? unchanged;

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
      await route.fulfill(pageFor({ ...addresses, show: standard, picture, planted, changes: changesOf(tabOf(request)) }));
    } else {
      await route.fulfill({ status: 404, contentType: 'text/plain', body: 'The fake Whatnot has nothing here.' });
    }
  }
  // Only the network's own addresses: an extension's pages are Chrome's to give.
  await context.route((url) => url.protocol === 'https:' || url.protocol === 'http:', answer);

  // Kept at once, so that a tab opened later is given it with its page.
  async function tell(page: Page, change: (from: Changes) => Changes): Promise<void> {
    const changes = change(changesOf(page));
    told.set(page, changes);
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate((next) => window.fakeWhatnot?.(next), changes);
  }

  return {
    tab(page) {
      if (page.context() !== context) throw new Error("This tab is of another context than the fake's.");
      return {
        rename: () => tell(page, renamed),
        remove: (part) => tell(page, (from) => removed(from, part)),
        remake: (part) => tell(page, (from) => remade(from, part)),
        restore: (part) => tell(page, (from) => restored(from, part)),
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
