// Acceptance lines 1, 2, 3 and 6 of docs/modules/questions.md, on the
// page that the fake draws from the project's own make.
import { expect } from '@playwright/test';
import { standard } from '../../fakes/whatnot/index';
import { theSwitch } from '../screen/hands';
import { openQuestions, tickOf } from './hands';
import { asked, boxOf, count, list, off, showOf, shown, test, undo } from './with-questions';

/** The standard show's questions up to a time. */
const upTo = (ms: number): string[] => standard.happenings.flatMap((one) => (one.kind === 'say' && one.asks === true && one.at <= ms ? [`${one.who} ${one.text}`] : []));
const [first = '', second = '', third = ''] = upTo(120_000);

test("1. the standard show's questions are in the list in order, each once, and nothing else is", async ({ page, fake }) => {
  await expect(list(page)).toHaveText('No open questions.');
  for (let at = 5000; at <= 120_000; at += 5000) {
    await fake.tab(page).to(at);
    await expect.poll(() => shown(page)).toEqual(upTo(at));
  }
  expect(upTo(120_000)).toHaveLength(3);
  await expect(count(page)).toHaveText('3 open');
});

test("2. after a press the next question's tick is where the press was", async ({ page, fake }) => {
  await fake.tab(page).to(120_000);
  await expect.poll(() => shown(page)).toEqual([first, second, third]);
  const box = await boxOf(tickOf(openQuestions(page).first()));
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.click(x, y);
  await expect.poll(() => shown(page)).toEqual([second, third]);
  await expect(count(page)).toHaveText('2 open');
  await expect(tickOf(openQuestions(page).first())).toBeFocused();
  // What is under the point: the row's words tell whose tick it is.
  const under = await list(page).evaluate((element, [left, top]) => (element.getRootNode() as ShadowRoot).elementFromPoint(left, top)?.parentElement?.textContent, [x, y] as const);
  expect(under).toBe(`✓${second}`);
});

test('3. after a reload the list is the questions of the chat as it stands, each open', async ({ page, fake, begin }) => {
  await fake.tab(page).to(60_000);
  await expect.poll(() => shown(page)).toEqual([first, second]);
  await tickOf(openQuestions(page).first()).click();
  await expect.poll(() => shown(page)).toEqual([second]);
  await page.reload();
  await begin();
  await expect.poll(() => shown(page)).toEqual([first, second]);
  await expect(count(page)).toHaveText('2 open');
  await expect(undo(page)).toBeHidden();
});

test('6. after the chat was taken out of the page and put back, the ticked question does not come back', async ({ page, fake }) => {
  const tab = fake.tab(page);
  await tab.to(60_000);
  await expect.poll(() => shown(page)).toEqual([first, second]);
  await tickOf(openQuestions(page).first()).click();
  await tab.remove('chat');
  await expect(off(page)).toBeVisible({ timeout: 15_000 });
  expect(await shown(page)).toEqual([second]);
  await tab.restore('chat');
  await expect(off(page)).toBeHidden({ timeout: 15_000 });
  // The third comes after the `stood`, and so tells that it was heard.
  await tab.to(66_000);
  await expect.poll(() => shown(page)).toEqual([second, third]);
  await expect(count(page)).toHaveText('2 open');
});

test("6. a question that comes while Whatnot's own screen shows is in the list after it, and the ticked one is not", async ({ page, fake }) => {
  await fake.tab(page).to(60_000);
  await expect.poll(() => shown(page)).toEqual([first, second]);
  await tickOf(openQuestions(page).first()).click();
  await theSwitch(page).click();
  await expect(openQuestions(page)).toHaveCount(0);
  await fake.tab(page).to(66_000);
  await theSwitch(page).click();
  await expect.poll(() => shown(page)).toEqual([second, third]);
});

test.describe('while the seller has scrolled down a full list', () => {
  test.use({ plays: showOf([...asked(0, 500), ...asked(1000, 5, 501)]) });

  test('what comes, and what goes for it, move nothing in sight, and a tick has the next under the press', async ({ page, fake }) => {
    await expect(count(page)).toHaveText('500 open');
    await list(page).evaluate((element) => {
      element.scrollTop = 4010;
    });
    const tick = tickOf(openQuestions(page).filter({ hasText: 'question 104?' }));
    const before = await boxOf(tick);
    await fake.tab(page).to(1000);
    await expect(openQuestions(page).last()).toContainText('question 505?');
    await expect(count(page)).toHaveText('500 open');
    await expect.poll(async () => (await boxOf(tick)).y).toBeCloseTo(before.y, 0);
    await page.mouse.click(before.x + 20, before.y + 20);
    const next = tickOf(openQuestions(page).filter({ hasText: 'question 105?' }));
    await expect(next).toBeFocused();
    await expect.poll(async () => (await boxOf(next)).y).toBeCloseTo(before.y, 0);
  });
});
