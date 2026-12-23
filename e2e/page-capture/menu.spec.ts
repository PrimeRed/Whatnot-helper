// Acceptance line 11: a menu open at a mouse's press is in the copy.
import { expect, type Download, type Locator, type Page } from '@playwright/test';
import type { Loaded } from '../shell/loaded';
import { read, saved } from './saved';
import { captureOf, COPIED, test } from './with-capture';

/** How a menu hears that it is to close: which event, and whether at the window, first of all, or at the document. */
type Closing = { type: 'pointerdown' | 'mousedown'; at: 'window' | 'document' };

/** Opens a menu of the test's own, which closes at a press anywhere. A script opens it: a mouse would press what the helper has over the page. */
async function openMenu(page: Page, closing: Closing): Promise<Locator> {
  await page.evaluate(({ type, at }) => {
    const menu = document.createElement('div');
    menu.setAttribute('role', 'menu');
    for (const words of ['Made-up line', 'Another made-up line']) {
      const line = document.createElement('div');
      line.setAttribute('role', 'menuitem');
      line.append(words);
      menu.append(line);
    }
    document.body.append(menu);
    const close = () => {
      menu.remove();
    };
    if (at === 'window') window.addEventListener(type, close, { capture: true, once: true });
    else document.addEventListener(type, close, { once: true });
  }, closing);
  const menu = page.locator('[role="menu"]');
  await expect(menu).toHaveCount(1);
  return menu;
}

const MENU = /<div role="menu">\n\s+<div role="menuitem">\n\s+Text \d+\n\s+<\/div>\n\s+<div role="menuitem">\n\s+Text \d+\n\s+<\/div>\n\s+<\/div>/;

/** Each file that Chrome is handed from now on. */
function filesOf(page: Page): Download[] {
  const files: Download[] = [];
  page.on('download', (download) => files.push(download));
  return files;
}

/** Sets the clock of the helper's script alone to a second of one made-up minute, where it stands still. */
const clockAt = (helper: Loaded, page: Page, second: number): Promise<unknown> =>
  helper.inScript(page, `{
    globalThis.realDate ??= Date;
    globalThis.Date = class extends realDate {
      constructor() { super(2026, 11, 22, 18, 45, ${String(second)}); }
    };
  }`);

/** Puts the mouse on the middle of the button. */
async function pointAt(page: Page): Promise<void> {
  const { x, y, width, height } = (await captureOf(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await page.mouse.move(x + width / 2, y + height / 2);
}

test.describe("11. a menu open at a mouse's press is in the copy", () => {
  const ways: [string, Closing][] = [
    ["at the pointer's going down, heard first at the window", { type: 'pointerdown', at: 'window' }],
    ["at the mouse's going down, heard at the document", { type: 'mousedown', at: 'document' }],
  ];
  for (const [name, closing] of ways) {
    test(`one that closes ${name}`, async ({ live }) => {
      const files = filesOf(live);
      const menu = await openMenu(live, closing);
      const { text } = await saved(live);
      await expect(menu).toHaveCount(0);
      expect(text).toMatch(MENU);
      await expect(live.getByText(COPIED)).toBeVisible();
      expect(files).toHaveLength(1);
    });
  }

  test('the file is named after the time the button went down', async ({ helper, live }) => {
    const coming = live.waitForEvent('download');
    await pointAt(live);
    await clockAt(helper, live, 30);
    await live.mouse.down();
    await clockAt(helper, live, 50);
    await live.mouse.up();
    const { name, text } = await read(await coming);
    expect(name).toBe('whatnot-page-2026-12-22-184530.txt');
    expect(text).toContain(' on 2026-12-22 at 18:45,');
    await expect(live.getByText(name)).toBeVisible();
  });

  test('a press let go elsewhere saves nothing, and a press by key after it copies the page anew', async ({ live }) => {
    const files = filesOf(live);
    await pointAt(live);
    await live.mouse.down();
    await live.mouse.move(400, 300);
    await live.mouse.up();
    await expect(live.getByText(COPIED)).toHaveCount(0);

    await live.evaluate(() => {
      const added = document.createElement('p');
      added.setAttribute('role', 'note');
      added.append('Made-up words');
      document.body.append(added);
    });
    const coming = live.waitForEvent('download');
    await captureOf(live).focus();
    await live.keyboard.press('Enter');
    expect((await read(await coming)).text).toMatch(/<p role="note">\n\s+Text \d+\n\s+<\/p>/);
    expect(files).toHaveLength(1);
  });

  test("the right button and a script's own events save nothing", async ({ live }) => {
    const files = filesOf(live);
    await captureOf(live).click({ button: 'right' });
    await captureOf(live).evaluate((button: HTMLElement) => {
      const how = { bubbles: true, composed: true, detail: 1 };
      button.dispatchEvent(new PointerEvent('pointerdown', how));
      button.dispatchEvent(new MouseEvent('mousedown', how));
      button.dispatchEvent(new PointerEvent('pointerup', how));
      button.dispatchEvent(new MouseEvent('mouseup', how));
      button.dispatchEvent(new PointerEvent('click', how));
      button.click();
    });
    await expect(live.getByText(COPIED)).toHaveCount(0);
    // A real one after them is the first that saves.
    await saved(live);
    expect(files).toHaveLength(1);
  });
});
