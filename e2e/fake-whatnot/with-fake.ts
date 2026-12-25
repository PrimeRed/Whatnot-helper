// For this module's own tests: a browser whose only way out leads
// nowhere, with the fake attached to its context.
import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { addresses, attach, nowhere, standard, type Fake, type Happening, type Part } from '../../fakes/whatnot/index';

export const test = base.extend<{ fake: Fake }>({
  proxy: nowhere,
  fake: async ({ context }, use) => {
    await use(await attach(context));
  },
});

/** A join's words on Whatnot's page, as the owner gave them. */
export const JOINED = 'joined 👋';

/** The five parts, in the order they stand on the live screen. */
export const parts = ['head', 'video', 'chat', 'auction', 'lineup'] as const satisfies readonly Part[];

const names: Record<Part, string> = { head: standard.title, video: 'Picture', chat: 'Chat', auction: 'Auction', lineup: 'Line-up' };

/** A part as the page first makes it, found by its role and label. */
export function partOf(page: Page, part: Part): Locator {
  return page.getByRole('region', { name: names[part], exact: true });
}

/** Whatever stands at a part's place, found by the order alone. */
export function placeOf(page: Page, part: Part): Locator {
  return page.locator('main > *').nth(parts.indexOf(part));
}

/** The address of each ask that the tab makes from now on. */
export function asksOf(page: Page): string[] {
  const asks: string[] = [];
  page.on('request', (request) => asks.push(request.url()));
  return asks;
}

/** The markup of the page's body, its class names, ids and pointers told apart from the rest. */
export function readBody(page: Page): Promise<{ rest: string; classes: string[]; ids: string[]; loose: string[] }> {
  return page.evaluate(() => {
    const copy = document.body.cloneNode(true) as HTMLElement;
    const all = [copy, ...copy.querySelectorAll('*')];
    const classes = new Set(all.flatMap((element) => [...element.classList]));
    const ids = new Set(all.map((element) => element.id).filter((id) => id !== ''));
    const loose: string[] = [];
    for (const element of all) {
      for (const pointer of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
        const id = element.getAttribute(pointer);
        if (id !== null && !ids.has(id)) loose.push(`${pointer}=${id}`);
        if (id !== null) element.setAttribute(pointer, '');
      }
      if (element.id !== '') element.id = '';
      if (element.hasAttribute('class')) element.setAttribute('class', String(element.classList.length));
    }
    return { rest: copy.outerHTML, classes: [...classes].sort(), ids: [...ids].sort(), loose };
  });
}

/** Each text in an element, in order, with how many elements are around it. */
export function textsIn(place: Locator): Promise<{ words: string; depth: number }[]> {
  return place.evaluate((top) => {
    const found: { words: string; depth: number }[] = [];
    const walk = (node: Node, depth: number): void => {
      if (node instanceof Text) found.push({ words: node.data, depth });
      for (const child of node.childNodes) walk(child, depth + 1);
    };
    walk(top, 0);
    return found;
  });
}

/** Opens the live screen, and waits until it is drawn. */
export async function openLive(page: Page): Promise<void> {
  await page.goto(addresses.live);
  await expect(page.locator('main > *').last()).toBeVisible();
}

/** The chat's lines as the page first makes them, each as its texts. */
export function linesOf(page: Page): Promise<string[][]> {
  return partOf(page, 'chat')
    .getByRole('log')
    .locator('> *')
    .evaluateAll((lines) => lines.map((line) => (line.children.length === 0 ? [line.textContent] : [...line.children].map((child) => child.textContent))));
}

/** A happening that is a line in the chat, as `linesOf` gives it. */
export function lineOf(happening: Happening): string[] {
  switch (happening.kind) {
    case 'say':
      return [happening.who, happening.text];
    case 'join':
      return [happening.who, JOINED];
    case 'notice':
      return [happening.text];
    case 'start':
    case 'bid':
      return [];
  }
}

/** The auction part's words below its title, a space between any two of its rows. */
export function saleOf(page: Page): Promise<string> {
  return partOf(page, 'auction')
    .getByRole('status')
    .locator('> *')
    .evaluateAll((rows) => rows.map((row) => row.textContent).join(' | '));
}

/** How many are watching, as the head says. */
export async function watchingOf(page: Page): Promise<number> {
  const words = await page.getByRole('main').getByText(/^\d+ watching$/).textContent();
  return Number.parseInt(words ?? '', 10);
}

/** The products that wait, in order. */
export function waitingOf(page: Page): Promise<string[]> {
  return partOf(page, 'lineup').getByRole('listitem').allTextContents();
}

/** Has a tab show the live screen, with a change told on the way. */
type Told = (page: Page, change: () => Promise<void>) => Promise<void>;

/**
 * Each way to tell a change: before the tab opens, while it is open, or
 * while it shows the other screen; or the tab is loaded again after it.
 */
export function waysToTell(open: (page: Page) => Promise<void>): Record<string, Told> {
  return {
    'before the tab opens': async (page, change) => {
      await change();
      await open(page);
    },
    'while it is open': async (page, change) => {
      await open(page);
      const asks = asksOf(page);
      await change();
      expect(asks).toEqual([]);
    },
    'and kept through a reload': async (page, change) => {
      await open(page);
      await change();
      await page.reload();
    },
    'while it shows the other screen': async (page, change) => {
      await page.goto(addresses.elsewhere);
      await change();
      await page.getByRole('banner').getByRole('link').click();
      await expect(page).toHaveURL(addresses.live);
    },
  };
}
