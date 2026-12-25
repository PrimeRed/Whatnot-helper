// Acceptance line 5 of docs/modules/quiet-chat.md: it has its place, and
// is worked by keyboard alone (D18).
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';
import { chat, count, expectNewest, focused, jump, joinsOf, list, rested, says, showOf, shown, test, theJoins, wheel } from './with-quiet-chat';

test.use({ kept: { joins: false }, plays: showOf([
  ...says(0, 299),
  { at: 0, kind: 'notice', text: 'Parcels from one evening travel together' },
  ...joinsOf(0, 3),
  ...says(0, 1, 300),
  ...says(1000, 3, 301),
]) });

const place = (page: Page): Locator => chat(page).locator('[data-place="chat"]');

/** Holds that the element has the focus and shows the ring round it. */
async function expectRing(one: Locator): Promise<void> {
  await expect(one).toBeFocused();
  const ring = await one.evaluate((element) => {
    const { outlineStyle, outlineWidth } = getComputedStyle(element);
    return { outlineStyle, wide: Number.parseFloat(outlineWidth) };
  });
  expect(ring).toEqual({ outlineStyle: 'solid', wide: 3 });
}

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
  const inPlace = await new AxeBuilder({ page }).include([['[data-found-by-test]', '[data-place="chat"]']]).analyze();
  // Both did look into the place.
  expect(inPlace.passes.map(({ id }) => id)).toContain('scrollable-region-focusable');
  expect(contrast.passes.map(({ id }) => id)).toEqual(['color-contrast']);
  return [...inPlace.violations, ...contrast.violations].map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join()}`);
}

test('5. the head and the list lie in the place for the chat, and fill it', async ({ page }) => {
  const boxOf = (one: Locator) => one.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  });
  const whole = await boxOf(place(page));
  const lines = await boxOf(list(page));
  expect(whole.bottom - whole.top).toBeGreaterThan(500);
  expect(lines).toEqual({ ...whole, top: whole.top + 40 });
  for (const part of [theJoins(page), count(page)]) {
    const box = await boxOf(part);
    expect(box.top).toBeGreaterThanOrEqual(whole.top);
    expect(box.bottom).toBeLessThanOrEqual(whole.top + 40);
    expect(box.left).toBeGreaterThanOrEqual(whole.left);
    expect(box.right).toBeLessThanOrEqual(whole.right);
  }
});

test('5. Tab reaches the switch, the list and the button, each with its ring, and the keys work them', async ({ page }) => {
  await expectNewest(page, 'tidewater_lee line 300');
  const next = async (one: Locator) => {
    await page.keyboard.press('Tab');
    await expectRing(one);
  };
  // From the video's place, which comes before the chat's side.
  await page.keyboard.press('Tab');
  await next(theJoins(page));
  await expect(theJoins(page)).not.toBeChecked();
  await page.keyboard.press('Space');
  await expect(theJoins(page)).toBeChecked();
  await expect(count(page)).toHaveCount(0);
  await expect(list(page)).toContainText('viewer1 joined');
  await page.keyboard.press('Space');
  await expect(theJoins(page)).not.toBeChecked();

  await next(list(page));
  const top = () => list(page).evaluate((element) => element.scrollTop);
  const end = await top();
  await page.keyboard.press('PageUp');
  await rested(page);
  const up = await top();
  expect(up).toBeLessThan(end - 200);
  await page.keyboard.press('ArrowUp');
  await rested(page);
  const less = await top();
  expect(less).toBeLessThan(up);
  await page.keyboard.press('ArrowDown');
  await rested(page);
  expect(await top()).toBeGreaterThan(less);
  await page.keyboard.press('Home');
  await expect.poll(top).toBe(0);
  await rested(page);

  await next(jump(page));
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('End');
  await expectNewest(page, 'tidewater_lee line 300');
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press('Home');
    await expect(jump(page)).toBeVisible();
    await rested(page);
    await next(jump(page));
    await page.keyboard.press(key);
    await expectNewest(page, 'tidewater_lee line 300');
    expect(await focused(page)).toBe('log');
  }
});

test('5. the accessibility check finds nothing, and no text is under 16 px', async ({ page, fake }) => {
  const expectWell = async () => {
    expect(await faultsOf(page)).toEqual([]);
    const least = await place(page).evaluate((element) => Math.min(...[element, ...element.querySelectorAll('*')].map((one) => Number.parseFloat(getComputedStyle(one).fontSize))));
    expect(least).toBeGreaterThanOrEqual(16);
  };
  await expectWell();
  await theJoins(page).click();
  await expect.poll(async () => (await shown(page)).length).toBe(304);
  await expectWell();
  await wheel(page, -400);
  await fake.tab(page).to(1000);
  await expect(jump(page)).toHaveText('3 new');
  await expectWell();
  await fake.tab(page).remove('chat');
  await expect(chat(page).getByText('The chat is off.')).toBeVisible({ timeout: 15_000 });
  await expectWell();
});
