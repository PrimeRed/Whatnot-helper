// Acceptance line 4: the page can be told to change its structure.
import { expect, type Page } from '@playwright/test';
import { addresses, attach, nowhere, type Tab } from '../../fakes/whatnot/index';
import { asksOf, parts, partOf, placeOf, readBody, test, textsIn } from './with-fake';

const wordParts = ['head', 'chat', 'auction', 'lineup'] as const;

// A change is told before the tab opens, while it is open, or while it
// shows the other screen; or the tab is loaded again after it.
type Told = (page: Page, change: () => Promise<void>) => Promise<void>;
const open = async (page: Page) => {
  await page.goto(addresses.live);
  await expect(page.locator('main > *').last()).toBeVisible();
};
const ways: Record<string, Told> = {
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

/** The body of a tab that was told nothing. */
async function untouched(page: Page) {
  const other = await page.context().newPage();
  await open(other);
  const body = await readBody(other);
  await other.close();
  return body;
}

/** The markup of all that stands on the screen, piece by piece. */
const pieces = (page: Page) => page.locator('main > *').evaluateAll((all) => all.map((element) => element.outerHTML));

const common = (one: string[], other: string[]) => one.filter((name) => other.includes(name));

for (const [way, told] of Object.entries(ways)) {
  test.describe(`4. told ${way}`, () => {
    test('rename: every class name and id is another, and nothing else', async ({ page, fake }) => {
      const before = await untouched(page);
      await told(page, () => fake.tab(page).rename());
      const after = await readBody(page);
      expect(after.rest).toBe(before.rest);
      expect(after.classes).toHaveLength(before.classes.length);
      expect(after.ids).toHaveLength(before.ids.length);
      expect(before.ids.length).toBeGreaterThan(0);
      expect(common(after.classes, before.classes)).toEqual([]);
      expect(common(after.ids, before.ids)).toEqual([]);
      expect(after.loose).toEqual([]);
      for (const part of parts) await expect(partOf(page, part)).toBeVisible();
      await expect(page.getByLabel('Say something')).toHaveRole('textbox');
      for (const part of parts) await expect(partOf(page, part)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    });

    for (const part of parts) {
      test(`remove ${part}: it is not in the page, and the others are as they were`, async ({ page, fake }) => {
        const other = await page.context().newPage();
        await open(other);
        const before = await pieces(other);
        await told(page, () => fake.tab(page).remove(part));
        await expect(partOf(page, part)).toHaveCount(0);
        expect(before).toHaveLength(parts.length + 1);
        expect(await pieces(page)).toEqual(before.toSpliced(parts.indexOf(part), 1));
      });
    }

    for (const part of wordParts) {
      test(`remake ${part}: the same words in other elements, one level deeper`, async ({ page, fake }) => {
        const other = await page.context().newPage();
        await open(other);
        const words = await textsIn(partOf(other, part));
        const before = await pieces(other);
        await told(page, () => fake.tab(page).remake(part));
        const place = placeOf(page, part);
        await expect(partOf(page, part)).toHaveCount(0);
        expect(words.length).toBeGreaterThan(0);
        expect(await textsIn(place)).toEqual(words.map((text) => ({ ...text, depth: text.depth + 1 })));
        const made = await place.evaluate((top) =>
          [top, ...top.querySelectorAll('*')].map((element) => `${element.localName} ${element.getAttributeNames().join(' ')}`),
        );
        expect(made.filter((element) => element !== 'div class' && element !== 'span class')).toEqual([]);
        const at = parts.indexOf(part);
        const after = await pieces(page);
        expect(after).toHaveLength(before.length);
        expect(after.toSpliced(at, 1)).toEqual(before.toSpliced(at, 1));
      });
    }

    for (const change of ['remove', 'remake'] as const) {
      test(`restore, after ${change}: the page is as it first was`, async ({ page, fake }) => {
        const before = await untouched(page);
        const tab = fake.tab(page);
        await told(page, async () => {
          for (const part of wordParts) await tab[change](part);
          for (const part of wordParts) await tab.restore(part);
        });
        expect(await readBody(page)).toEqual(before);
      });
    }
  });
}

test.describe('4. one change and another', () => {
  test('the picture plays again once it is restored', async ({ page, fake }) => {
    await open(page);
    await fake.tab(page).remove('video');
    await expect(page.locator('video')).toHaveCount(0);
    await fake.tab(page).restore('video');
    await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => !video.paused && video.videoWidth > 0 && video.currentTime > 0)).toBe(true);
    await expect(placeOf(page, 'video').locator('video')).toHaveCount(1);
  });

  test('a part that was removed stays away when it is remade, until its restore', async ({ page, fake }) => {
    await open(page);
    const tab = fake.tab(page);
    await tab.remove('chat');
    await tab.remake('chat');
    await expect(page.locator('main > *')).toHaveCount(parts.length);
    await tab.restore('chat');
    await expect(partOf(page, 'chat')).toBeVisible();
  });

  test('a restore of a part that was not changed leaves it alone', async ({ page, fake }) => {
    await open(page);
    await page.getByLabel('Say something').fill('half a line');
    await fake.tab(page).restore('chat');
    await fake.tab(page).rename();
    await fake.tab(page).remove('head');
    await expect(page.getByLabel('Say something')).toHaveValue('half a line');
  });

  test('a rename goes through a remade part too, and through one restored after it', async ({ page, fake }) => {
    await open(page);
    const tab = fake.tab(page);
    await tab.remake('lineup');
    const before = await readBody(page);
    await tab.rename();
    const after = await readBody(page);
    expect(after.rest).toBe(before.rest);
    expect(common(after.classes, before.classes)).toEqual([]);
    await tab.restore('lineup');
    const restored = await readBody(page);
    expect(restored.loose).toEqual([]);
    expect(common(restored.ids, before.ids)).toEqual([]);
  });

  test('a change told to one tab leaves another as it was', async ({ page, context, fake }) => {
    await open(page);
    const other = await context.newPage();
    await open(other);
    const before = await readBody(other);
    await fake.tab(page).rename();
    await fake.tab(page).remove('chat');
    expect(await readBody(other)).toEqual(before);
    await other.reload();
    expect(await readBody(other)).toEqual(before);
  });
});

test.describe('4. the sets of names', () => {
  async function sets(page: Page, tab: Tab): Promise<string[][]> {
    const found: string[][] = [];
    await open(page);
    for (const again of [true, true, false]) {
      const { classes, ids } = await readBody(page);
      found.push([...classes, ...ids]);
      await (again ? tab.rename() : Promise.resolve());
    }
    return found;
  }

  test('a second rename gives a third set, and two runs give the same sets', async ({ page, fake, browser }) => {
    const [first = [], second = [], third = []] = await sets(page, fake.tab(page));
    expect(first.length).toBeGreaterThan(0);
    expect(common(first, second)).toEqual([]);
    expect(common(second, third)).toEqual([]);
    expect(common(first, third)).toEqual([]);

    const run = await browser.newContext({ proxy: nowhere });
    const later = await attach(run);
    const elsewhere = await run.newPage();
    expect(await sets(elsewhere, later.tab(elsewhere))).toEqual([first, second, third]);
    await run.close();
  });
});
