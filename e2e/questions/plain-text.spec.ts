// Acceptance line 4 of docs/modules/questions.md: a question is shown as
// plain text, whatever it holds (D15).
import { expect } from '@playwright/test';
import { openQuestions, tickOf } from './hands';
import { boxOf, list, showOf, shown, test } from './with-questions';

const MARKUP = '<img src="x" onerror="window.ranFromChat = true"><script>window.ranFromChat = true</script> real?';
const LONG_WORD = `${'w'.repeat(2999)}?`;
const LONG = `is it real ${'and more of it '.repeat(66)}`.trim();
const THREE_LINES = `is it real ${'and more of it '.repeat(14)}`.trim();

test.describe('4. on a show with hard questions', () => {
  test.use({ plays: showOf([
    { at: 0, kind: 'say', who: 'ada', text: MARKUP },
    { at: 0, kind: 'say', who: '\u202Emaerts_edis', text: 'gold?' },
    { at: 0, kind: 'say', who: 'שלום', text: 'steel?' },
    { at: 0, kind: 'say', who: 'bea', text: LONG_WORD },
    { at: 0, kind: 'say', who: 'cleo', text: LONG },
    { at: 0, kind: 'say', who: 'dora', text: THREE_LINES },
    { at: 0, kind: 'say', who: 'bea', text: 'any box' },
  ]) });

  test('what would be markup is its own characters, and nothing of it has run', async ({ page }) => {
    await expect(openQuestions(page)).toHaveCount(7);
    expect((await shown(page))[0]).toBe(`ada ${MARKUP}`);
    await expect(list(page).locator('img, script, a')).toHaveCount(0);
    expect(await page.evaluate(() => 'ranFromChat' in window)).toBe(false);
  });

  test('a name that turns the writing leaves the tick at its left and the words at its right', async ({ page }) => {
    for (const words of ['gold?', 'steel?']) {
      const row = openQuestions(page).filter({ hasText: words });
      const [tick, name, said] = [await boxOf(tickOf(row)), await boxOf(row.locator('bdi').first()), await boxOf(row.locator('bdi').last())] as const;
      expect(tick.x + tick.width).toBeLessThanOrEqual(name.x);
      expect(name.x + name.width).toBeLessThanOrEqual(said.x + 0.5);
      expect(Math.abs(name.y - said.y)).toBeLessThan(1);
    }
  });

  test('a long word leaves nothing to scroll sideways, and a long question is no higher than three lines', async ({ page }) => {
    expect(LONG.length).toBeGreaterThanOrEqual(1000);
    await expect(openQuestions(page)).toHaveCount(7);
    expect(await list(page).evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBe(0);
    const high = await openQuestions(page).evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height));
    // One of three lines that is not cut has the height of those that are.
    const cut = await openQuestions(page).nth(5).locator('> div').evaluate(({ scrollHeight, clientHeight }) => scrollHeight - clientHeight);
    expect(cut).toBe(0);
    expect(high).toEqual([high[0], 40, 40, 88, 88, 88, 40]);
  });
});
