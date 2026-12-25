// Acceptance line 5 of docs/modules/questions.md: it has its place, and
// is worked by keyboard alone (D18).
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';
import { openQuestions, tickOf } from './hands';
import { asked, count, list, off, place, showOf, shown, test, undo } from './with-questions';

test.use({ plays: showOf([...asked(1000, 12), { at: 1000, kind: 'say', who: 'ada', text: `is it real ${'and more of it '.repeat(40)}`.trim() }]) });

/** Holds that the element has the focus and shows the ring round it. */
async function expectRing(one: Locator): Promise<void> {
  await expect(one).toBeFocused();
  const ring = await one.evaluate((element) => {
    const { outlineStyle, outlineWidth } = getComputedStyle(element);
    return { outlineStyle, wide: Number.parseFloat(outlineWidth) };
  });
  expect(ring).toEqual({ outlineStyle: 'solid', wide: 3 });
}

/** Holds that it is in sight, whole but for part of a pixel. */
const expectInSight = (one: Locator) => expect(one).toBeInViewport({ ratio: 0.97 });

/**
 * What the accessibility check finds in the place, each by its rule. It
 * measures no contrast outside the page's `body`, so for that rule alone
 * a copy of the place, styles and all, is made there.
 */
async function faultsOf(page: Page): Promise<string[]> {
  await place(page).evaluate((element) => {
    const root = element.getRootNode() as ShadowRoot;
    root.host.setAttribute('data-found-by-test', '');
    const copy = document.createElement('div');
    copy.id = 'copied-by-test';
    const shadow = copy.attachShadow({ mode: 'open' });
    shadow.adoptedStyleSheets = [...root.adoptedStyleSheets].map((sheet) => {
      const same = new CSSStyleSheet();
      same.replaceSync([...sheet.cssRules].map(({ cssText }) => cssText).join('\n'));
      return same;
    });
    const dialog = document.createElement('dialog');
    const side = document.createElement('section');
    side.className = 'side';
    side.style.height = '600px';
    const again = element.cloneNode(true) as HTMLElement;
    again.style.height = '100%';
    side.append(again);
    dialog.append(side);
    shadow.append(dialog);
    document.body.append(copy);
    dialog.showModal();
  });
  const contrast = await new AxeBuilder({ page }).include('#copied-by-test').withRules('color-contrast').analyze();
  await page.locator('#copied-by-test').evaluate((copy) => {
    copy.remove();
  });
  const inPlace = await new AxeBuilder({ page }).include([['[data-found-by-test]', '[data-place="questions"]']]).analyze();
  // Both did look into the place.
  expect(inPlace.passes.map(({ id }) => id)).toContain('list');
  expect(contrast.passes.map(({ id }) => id)).toEqual(['color-contrast']);
  return [...inPlace.violations, ...contrast.violations].map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join()}`);
}

test('5. the head and the list lie in the place for the questions, and fill it', async ({ page, fake }) => {
  await fake.tab(page).to(1000);
  await tickOf(openQuestions(page).first()).click();
  const boxOf = (one: Locator) => one.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  });
  const whole = await boxOf(place(page));
  expect(whole.bottom - whole.top).toBeGreaterThan(250);
  expect(await boxOf(list(page))).toEqual({ ...whole, top: whole.top + 40 });
  for (const part of [place(page).getByText('Questions', { exact: true }), count(page), undo(page)]) {
    const box = await boxOf(part);
    expect(box.top).toBeGreaterThanOrEqual(whole.top);
    expect(box.bottom).toBeLessThanOrEqual(whole.top + 40);
    expect(box.left).toBeGreaterThanOrEqual(whole.left);
    expect(box.right).toBeLessThanOrEqual(whole.right);
  }
});

test('5. Tab reaches `Undo` and each tick from the top, each with its ring and in sight, and the keys work them', async ({ page, fake }) => {
  await fake.tab(page).to(1000);
  await expect(count(page)).toHaveText('13 open');
  const next = async (one: Locator) => {
    await page.keyboard.press('Tab');
    await expectRing(one);
    await expectInSight(one);
  };
  // From the video's place, which comes before the chat's side.
  await page.keyboard.press('Tab');
  await next(tickOf(openQuestions(page).first()));
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await shown(page))[0]).toBe('tidewater_lee question 2?');
  await expectRing(tickOf(openQuestions(page).first()));
  await page.keyboard.press('Space');
  await expect(count(page)).toHaveText('11 open');
  await page.keyboard.press('Shift+Tab');
  await expectRing(undo(page));
  for (let at = 0; at < 11; at += 1) await next(tickOf(openQuestions(page).nth(at)));
  // The last one goes, and the one above has the focus.
  await page.keyboard.press('Enter');
  await expectInSight(tickOf(openQuestions(page).nth(9)));
  await expectRing(tickOf(openQuestions(page).nth(9)));
  await undo(page).focus();
  await page.keyboard.press('Enter');
  await expectRing(tickOf(openQuestions(page).nth(10)));
  await expectInSight(tickOf(openQuestions(page).nth(10)));
  await undo(page).focus();
  await page.keyboard.press('Space');
  await expect(count(page)).toHaveText('12 open');
  await expectRing(tickOf(openQuestions(page).first()));
});

test('5. Enter held down ticks one question, and no more', async ({ page, fake }) => {
  await fake.tab(page).to(1000);
  await tickOf(openQuestions(page).first()).focus();
  for (let press = 0; press < 6; press += 1) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(count(page)).toHaveText('12 open');
  await expect(tickOf(openQuestions(page).first())).toBeFocused();
});

test('5. the accessibility check finds nothing, and no text is under 16 px', async ({ page, fake }) => {
  const expectWell = async () => {
    expect(await faultsOf(page)).toEqual([]);
    const least = await place(page).evaluate((element) => Math.min(...[element, ...element.querySelectorAll('*')].map((one) => Number.parseFloat(getComputedStyle(one).fontSize))));
    expect(least).toBeGreaterThanOrEqual(16);
  };
  await expect(list(page)).toHaveText('No open questions.');
  await expectWell();
  await fake.tab(page).to(1000);
  await tickOf(openQuestions(page).first()).click();
  await expect(undo(page)).toBeVisible();
  await expectWell();
  await expect(place(page).getByRole('log')).toHaveCount(0);
  await fake.tab(page).remove('chat');
  await expect(off(page)).toBeVisible({ timeout: 15_000 });
  await expectWell();
});
