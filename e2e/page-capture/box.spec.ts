// Acceptance line 9: the box says what happened, and leaves with the
// show's page.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { saved } from './saved';
import { breakMaking, captureOf, COPIED, FAILED, test } from './with-capture';

/** Moves the element that holds the button, and marks it for the accessibility check. */
const moveTo = (page: Page, parent: 'html' | 'body'): Promise<void> =>
  captureOf(page).evaluate((button, name) => {
    const { host } = button.getRootNode() as ShadowRoot;
    host.setAttribute('data-found-by-test', '');
    document.querySelector(name)?.append(host);
  }, parent);

/**
 * What the accessibility check finds in the element that holds the
 * button, each by its rule. It measures no contrast outside the page's
 * `body` (tried), so for that rule alone the element is moved there.
 */
async function faultsOf(page: Page): Promise<string[]> {
  const check = () => new AxeBuilder({ page }).include('[data-found-by-test]');
  await moveTo(page, 'html');
  const inPlace = await check().analyze();
  await moveTo(page, 'body');
  const contrast = await check().withRules('color-contrast').analyze();
  await moveTo(page, 'html');
  // Both did look into the box.
  expect(inPlace.passes.map(({ id }) => id)).toContain('button-name');
  expect(contrast.passes.map(({ id }) => id)).toEqual(['color-contrast']);
  expect(contrast.incomplete).toEqual([]);
  return [...inPlace.violations, ...contrast.violations].map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join()}`);
}

/** How many elements with a shadow root the page has: the fake has none of its own. */
const helpersOwn = (page: Page): Promise<number> => page.evaluate(() => [...document.querySelectorAll('*')].filter(({ shadowRoot }) => shadowRoot !== null).length);

/**
 * Follows the page's own link to its other screen, which loads no page.
 * A script presses it: a mouse would press what the helper has over it.
 */
async function follow(page: Page, to: string): Promise<void> {
  await page.getByRole('banner').getByRole('link').evaluate((link: HTMLElement) => {
    link.click();
  });
  await expect(page).toHaveURL(to);
}

test.describe("9. the box says what happened, and leaves with the show's page", () => {
  test('while it waits, the button is in the bottom left corner', async ({ live }) => {
    const window = await live.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    const box = await captureOf(live).boundingBox();
    const { x, y, width, height } = box ?? { x: -1, y: -1, width: 0, height: 0 };
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(window.width / 2);
    expect(y).toBeGreaterThanOrEqual(window.height * 0.9);
    expect(y + height).toBeLessThanOrEqual(window.height);
  });

  test('it is reached by Tab', async ({ live }) => {
    await expect(async () => {
      await live.keyboard.press('Tab');
      await expect(captureOf(live)).toBeFocused({ timeout: 100 });
    }).toPass();
  });

  test('the accessibility check finds nothing in the box, with a line and without', async ({ live }) => {
    expect(await faultsOf(live)).toEqual([]);
    await saved(live);
    await expect(live.getByRole('status').filter({ hasText: COPIED })).toBeVisible();
    expect(await faultsOf(live)).toEqual([]);
  });

  test("after a move nothing of the helper's is in the page, and back there is one button", async ({ live }) => {
    await saved(live);
    await follow(live, addresses.elsewhere);
    await expect(captureOf(live)).toHaveCount(0);
    expect(await helpersOwn(live)).toBe(0);
    await follow(live, addresses.live);
    await expect(captureOf(live)).toHaveCount(1);
    expect(await helpersOwn(live)).toBe(1);
  });

  // The owner's first try, on a real show: the button showed, and went
  // as the page's products loaded.
  for (const [how, throwOut] of [
    ['clears its root of what it did not put there', () => {
      for (const child of [...document.documentElement.children]) if (!['HEAD', 'BODY'].includes(child.tagName)) child.remove();
    }],
    ['puts a new root in place of the old one', () => {
      const old = document.documentElement;
      const fresh = document.createElement('html');
      fresh.append(...old.querySelectorAll(':scope > head, :scope > body'));
      old.replaceWith(fresh);
    }],
  ] as const) {
    test(`when the page ${how}, the button comes back and saves a copy`, async ({ live }) => {
      await expect(captureOf(live)).toHaveCount(1);
      await live.evaluate(throwOut);
      await expect(captureOf(live)).toHaveCount(1);
      expect(await helpersOwn(live)).toBe(1);
      await saved(live);
      await expect(live.getByText(COPIED)).toBeVisible();
    });
  }

  test("when the making throws, the fault's line shows until the next press, and the script's own world gets the error", async ({ helper, live }) => {
    let files = 0;
    live.on('download', () => (files += 1));
    const listen = "globalThis.heard = []; addEventListener('error', (event) => heard.push(String(event.error)));";
    await helper.inScript(live, listen);
    await live.evaluate(listen);
    const { mend } = await breakMaking(helper, live);

    await captureOf(live).click();
    await expect(live.getByText(FAILED, { exact: true })).toBeVisible();
    expect(await helper.inScript(live, 'heard')).toEqual([expect.stringMatching(/^TypeError: /)]);
    expect(await live.evaluate('heard')).toEqual([]);

    await mend();
    await saved(live);
    await expect(live.getByText(FAILED)).toHaveCount(0);
    await expect(live.getByText(COPIED)).toBeVisible();
    expect(files).toBe(1);
  });
});
