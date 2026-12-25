// Acceptance lines 1, 4, 6 and 7 of docs/modules/quiet-chat.md, on the
// page that the fake draws from the project's own make.
import { expect } from '@playwright/test';
import { type Happening, standard } from '../../fakes/whatnot/index';
import { chat, count, expectNewest, expectStill, jump, joinsOf, list, says, showOf, shown, standsAt, test, theJoins, wheel } from './with-quiet-chat';

/** What the list should show for each happening up to a time, with the winner's notice where the show's one sale that is won ends. */
const upTo = (ms: number): string[] => {
  const words = (happening: Happening): string[] => {
    if (happening.kind === 'say') return [`${happening.who} ${happening.text}`];
    return happening.kind === 'notice' ? [happening.text] : [];
  };
  const so = (from: number, to: number) => standard.happenings.filter(({ at }) => at > from && at <= Math.min(to, ms)).flatMap(words);
  return [...so(-1, 50_000), ...(ms >= 50_000 ? ['brass_lantern won Fennholt Field 38 for $17'] : []), ...so(50_000, Number.POSITIVE_INFINITY)];
};
const joinsUpTo = (ms: number): number => standard.happenings.filter(({ at, kind }) => kind === 'join' && at <= ms).length;

test("1. the standard show's messages and notices show in order, each once, and its joins are counted", async ({ page, fake }) => {
  await expect.poll(() => shown(page)).toEqual(upTo(0));
  for (let at = 5000; at <= 120_000; at += 5000) {
    await fake.tab(page).to(at);
    await expect.poll(() => shown(page)).toEqual(upTo(at));
    await expect(count(page)).toHaveText(`${String(joinsUpTo(at))} hidden`);
  }
  expect(joinsUpTo(120_000)).toBeGreaterThanOrEqual(20);
});

test('4. the message that would be markup is its own characters, and nothing of it has run', async ({ page, fake }) => {
  await fake.tab(page).to(120_000);
  await expect(list(page)).toContainText('<img src="x" onerror="window.ranFromChat = true"><script>window.ranFromChat = true</script> nice piece');
  await expect(list(page).locator('img, script, a, button')).toHaveCount(0);
  expect(await page.evaluate(() => 'ranFromChat' in window)).toBe(false);
});

test.describe('4. on a show with hard names and words', () => {
  const LONG = 'w'.repeat(3000);
  test.use({ plays: showOf([
    { at: 0, kind: 'join', who: '\u202Emaerts_edis' },
    { at: 0, kind: 'join', who: 'שלום' },
    { at: 0, kind: 'say', who: 'ada', text: LONG },
  ]) });

  test('a name that turns the writing leaves `joined` to its right, and a long word leaves nothing to scroll sideways', async ({ page }) => {
    await theJoins(page).click();
    const joins = list(page).locator('> *').filter({ hasText: 'joined' });
    await expect(joins).toHaveCount(2);
    const apart = await joins.evaluateAll((lines) => lines.map((line) => {
      const [name, word] = [line.firstChild, line.lastChild].map((node) => {
        const range = document.createRange();
        if (node) range.selectNodeContents(node);
        return range.getBoundingClientRect();
      });
      return (word?.left ?? 0) - (name?.right ?? Number.POSITIVE_INFINITY);
    }));
    for (const gap of apart) expect(gap).toBeGreaterThanOrEqual(-0.5);
    await expect(list(page)).toContainText(LONG);
    expect(await list(page).evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBe(0);
    expect(await list(page).evaluate((element) => [...element.children].every((line) => line.scrollWidth <= element.clientWidth))).toBe(true);
  });
});

test('6. after the chat was taken out of the page and put back, the list is the chat as the show stands', async ({ page, fake }) => {
  const tab = fake.tab(page);
  await tab.to(6000);
  await expect.poll(() => shown(page)).toEqual(upTo(6000));
  await tab.remove('chat');
  await tab.to(48_000);
  const off = chat(page).getByText("The chat is off. Nothing new shows here until the helper finds Whatnot's chat again.", { exact: true });
  await expect(off).toBeVisible({ timeout: 15_000 });
  expect(await shown(page)).toEqual(upTo(6000));
  await tab.restore('chat');
  await expect.poll(() => shown(page)).toEqual(upTo(48_000));
  await expect(off).toBeHidden();
  await expect(count(page)).toHaveText(`${String(joinsUpTo(48_000))} hidden`);
});

test.describe('7. on a long show', () => {
  test.use({ kept: { joins: false }, plays: showOf([
    ...says(0, 300),
    ...says(1000, 600, 301),
    ...says(1000, 600, 901),
    ...joinsOf(2000, 3000),
    ...says(3000, 1, 1501),
  ]) });

  test('the list holds the last 1,000 messages, and 1,000 joins at most', async ({ page, fake }) => {
    await fake.tab(page).to(1000);
    await expect.poll(async () => (await shown(page)).length).toBe(1000);
    await expectNewest(page, 'tidewater_lee line 1500');
    expect((await shown(page))[0]).toBe('tidewater_lee line 501');
    await fake.tab(page).to(3000);
    await expect(count(page)).toHaveText('3,000 hidden');
    await theJoins(page).click();
    const all = await shown(page);
    expect(all).toHaveLength(2000);
    const joins = all.filter((line) => line.endsWith(' joined'));
    expect([joins.length, joins[0], joins.at(-1)]).toEqual([1000, 'viewer2001 joined', 'viewer3000 joined']);
    await expectNewest(page, 'tidewater_lee line 1501');
  });
});

test.describe('7. on a long show, while the list is reading', () => {
  test.use({ plays: showOf([...says(0, 1000), ...says(1000, 2000, 1001), ...says(2000, 2500, 3001), ...says(3000, 5000, 5501)]) });

  test('none goes until there are 5,000, and the line in sight stays where it is', async ({ page, fake }) => {
    await expectNewest(page, 'tidewater_lee line 1000');
    const before = await wheel(page, -100);
    await fake.tab(page).to(1000);
    await expect(jump(page)).toHaveText('2,000 new');
    expect(await shown(page)).toHaveLength(3000);
    await expectStill(page, before);
    // 500 go from above those in sight.
    await fake.tab(page).to(2000);
    await expect(jump(page)).toHaveText('4,500 new');
    expect((await shown(page))[0]).toBe('tidewater_lee line 501');
    expect(await shown(page)).toHaveLength(5000);
    await expectStill(page, before);
    // All that were in sight are among the oldest: the oldest held is next.
    await fake.tab(page).to(3000);
    await expect(jump(page)).toHaveText('9,500 new');
    expect(await standsAt(page)).toMatchObject({ first: 'tidewater_lee line 5501', last: 'tidewater_lee line 10500' });
    await jump(page).click();
    await expectNewest(page, 'tidewater_lee line 10500');
    expect(await shown(page)).toHaveLength(1000);
  });
});
