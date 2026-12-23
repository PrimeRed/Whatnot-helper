// Acceptance line 7: one press saves one file to the seller's computer,
// and nothing is sent anywhere.
import { expect, type Download, type Page } from '@playwright/test';
import { read, saved } from './saved';
import { captureOf, COPIED, test } from './with-capture';

/** Each file that Chrome is handed from now on. */
function filesOf(page: Page): Download[] {
  const files: Download[] = [];
  page.on('download', (download) => files.push(download));
  return files;
}

/**
 * What Whatnot's own world sees from now on. `box` is the element that
 * holds the button. One change is not counted: a mark of the helper's
 * own being set, once, where there was none. The helper sets its marks
 * as it starts, whether anyone presses or not, and a slow start falls
 * into the test. They are those that a copy leaves out.
 */
async function watchFrom(page: Page): Promise<() => Promise<{ clicks: string[]; changes: number; errors: number }>> {
  const box = await captureOf(page).evaluateHandle((button) => (button.getRootNode() as ShadowRoot).host);
  const seen = await page.evaluateHandle((held) => {
    const found = { clicks: [] as string[], changes: [] as MutationRecord[], errors: 0 };
    const click = (event: Event) => found.clicks.push(event.target === held && event.isTrusted ? 'the box' : 'another');
    window.addEventListener('click', click, { capture: true });
    for (const kind of ['error', 'unhandledrejection']) window.addEventListener(kind, () => (found.errors += 1));
    new MutationObserver((changes) => found.changes.push(...changes)).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeOldValue: true,
      characterData: true,
    });
    return found;
  }, box);
  return () =>
    seen.evaluate(({ clicks, changes, errors }) => {
      const isMark = (name: string) => name.startsWith('data-whatnot-helper');
      const markSet = ({ type, target, attributeName, oldValue }: MutationRecord): boolean => {
        // With no value before it, the attribute was not there: it was set.
        if (type !== 'attributes' || attributeName === null || oldValue !== null) return false;
        return isMark(attributeName) || (attributeName === 'popover' && target instanceof HTMLVideoElement && target.getAttributeNames().some(isMark));
      };
      const once = (change: MutationRecord) =>
        changes.filter(({ target, attributeName }) => target === change.target && attributeName === change.attributeName).length === 1;
      return { clicks, changes: changes.filter((change) => !(markSet(change) && once(change))).length, errors };
    });
}

test.describe('7. one press saves one file, and nothing is sent anywhere', () => {
  test('a press gives one download, and the line that names it', async ({ live }) => {
    const files = filesOf(live);
    const before = Math.floor(Date.now() / 1000) * 1000;
    const { name, text } = await saved(live);
    await expect(live.getByText(COPIED)).toBeVisible();
    await expect(live.getByText(name)).toBeVisible();
    expect(files).toHaveLength(1);
    expect(text).toMatch(/^<!--\nA copy of Whatnot's seller page/);
    const [, day = '', hours = '', minutes = '', seconds = ''] = /^whatnot-page-(\d{4}-\d\d-\d\d)-(\d\d)(\d\d)(\d\d)\.txt$/.exec(name) ?? [];
    const at = new Date(`${day}T${hours}:${minutes}:${seconds}`).getTime();
    expect(at).toBeGreaterThanOrEqual(before);
    expect(at).toBeLessThanOrEqual(Date.now());
  });

  test('from the press to the saved file the browser makes no request', async ({ helper, live }) => {
    const asked: string[] = [];
    helper.context.on('request', (request) => asked.push(request.url()));
    await saved(live);
    // One of the test's own, which comes after any that the press made.
    await live.evaluate(() => fetch('/made-up/logo.svg'));
    expect(asked).toEqual(['https://www.whatnot.com/made-up/logo.svg']);
    expect(helper.fake.refused()).toEqual([]);
  });

  test("Whatnot's own world sees the press on the box and nothing else", async ({ live }) => {
    const seen = await watchFrom(live);
    await saved(live);
    await expect(live.getByText(COPIED)).toBeVisible();
    expect(await seen()).toEqual({ clicks: ['the box'], changes: 0, errors: 0 });
  });

  for (const key of ['Enter', 'Space']) {
    test(`${key} on the button saves a file`, async ({ live }) => {
      const files = filesOf(live);
      const coming = live.waitForEvent('download');
      await captureOf(live).focus();
      await live.keyboard.press(key);
      expect((await read(await coming)).text).toContain('<html');
      await expect(live.getByText(COPIED)).toBeVisible();
      expect(files).toHaveLength(1);
    });
  }

  test('three presses save three', async ({ live }) => {
    const files = filesOf(live);
    for (const count of [1, 2, 3]) {
      expect((await saved(live)).text).toContain('<html');
      expect(files).toHaveLength(count);
    }
  });

  test("a press that the page's own script makes saves nothing", async ({ live }) => {
    const files = filesOf(live);
    await captureOf(live).evaluate((button: HTMLElement) => {
      button.click();
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    });
    await expect(live.getByText(COPIED)).toHaveCount(0);
    // A real one after them is the first that saves.
    await saved(live);
    expect(files).toHaveLength(1);
  });
});
