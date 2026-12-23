// Acceptance line 8: the show goes on, whatever is done to the
// structure.
import { expect } from '@playwright/test';
import { linesOf, openLive, partOf, parts, placeOf, readBody, saleOf, test, textsIn } from './with-fake';

const wordParts = ['head', 'chat', 'auction', 'lineup'] as const;
/** In the first sale, at its end, and past it. */
const times = [30_000, 50_000, 120_000];

test.describe('8. the show goes on', () => {
  for (const part of wordParts) {
    test(`in a remade ${part}, what the show adds comes in that make`, async ({ page, context, fake }) => {
      const other = await context.newPage();
      await openLive(other);
      await openLive(page);
      await fake.tab(page).remake(part);
      const top = await placeOf(page, part).evaluateHandle((element) => element);
      for (const at of times) {
        await fake.tab(page).to(at);
        await fake.tab(other).to(at);
        const words = await textsIn(partOf(other, part));
        expect(await textsIn(placeOf(page, part))).toEqual(words.map((text) => ({ ...text, depth: text.depth + 1 })));
        const made = await placeOf(page, part).evaluate((element) => [...element.querySelectorAll('*')].map(({ localName, attributes }) => `${localName} ${[...attributes].map(({ name }) => name).join(' ')}`));
        expect(made.filter((element) => element !== 'div class' && element !== 'span class')).toEqual([]);
        // It went on in the same elements, and was not made anew.
        expect(await top.evaluate((element) => element.isConnected)).toBe(true);
      }
      // Remade after the show moved, it is the same as remade before.
      await fake.tab(other).remake(part);
      expect(await readBody(page)).toEqual(await readBody(other));
    });
  }

  for (const change of ['remove', 'remake'] as const) {
    test(`a part under ${change} while the show went on shows, once restored, where the show stands`, async ({ page, context, fake }) => {
      const other = await context.newPage();
      await openLive(other);
      await openLive(page);
      const tab = fake.tab(page);
      for (const part of wordParts) await tab[change](part);
      for (const at of times) {
        await tab.to(at);
        await fake.tab(other).to(at);
        for (const part of wordParts) await tab.restore(part);
        expect(await readBody(page)).toEqual(await readBody(other));
        for (const part of wordParts) await tab[change](part);
      }
      await expect(partOf(page, 'chat')).toHaveCount(0);
    });
  }

  test('a rename in mid-show loses no line, and the show goes on in the new names', async ({ page, context, fake }) => {
    const other = await context.newPage();
    await openLive(other);
    await openLive(page);
    await fake.tab(page).to(30_000);
    const before = await linesOf(page);
    const first = await readBody(page);
    await fake.tab(page).rename();
    expect(await linesOf(page)).toEqual(before);
    await fake.tab(page).to(52_000);
    await fake.tab(other).to(52_000);
    expect(await linesOf(page)).toEqual(await linesOf(other));
    const after = await readBody(page);
    expect(after.rest).toBe((await readBody(other)).rest);
    expect(after.loose).toEqual([]);
    expect(after.classes.filter((name) => first.classes.includes(name))).toEqual([]);
    for (const part of parts) await expect(partOf(page, part)).toBeVisible();
  });

  test('of two tabs, a `to` or a change told to one leaves the other as it was', async ({ page, context, fake }) => {
    const other = await context.newPage();
    await openLive(other);
    await openLive(page);
    await fake.tab(other).to(25_000);
    const before = await readBody(other);
    await fake.tab(page).to(50_000);
    await fake.tab(page).remake('auction');
    await fake.tab(page).rename();
    expect(await readBody(other)).toEqual(before);
    expect(fake.tab(other).now()).toBe(25_000);
    await other.reload();
    expect(await readBody(other)).toEqual(before);
    expect(await saleOf(other)).toMatch(/Time left 25$/);
    // Nor is a tab that was told nothing moved by either.
    const untold = await context.newPage();
    await openLive(untold);
    expect(fake.tab(untold).now()).toBe(0);
    expect(await linesOf(untold)).toHaveLength(3);
    expect(await saleOf(untold)).toBe('Nothing is on sale');
    await expect(partOf(untold, 'auction')).toBeVisible();
  });
});
