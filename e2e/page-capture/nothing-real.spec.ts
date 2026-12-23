// Acceptance line 8: the saved copy of the fake's show holds nothing of
// the show.
import { execFileSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';
import { planted, standard } from '../../fakes/whatnot/index';
import { saved } from './saved';
import { test } from './with-capture';

const RULES = new URL('../../tools/checks/rules.mjs', import.meta.url).href;

/** What the project's own check finds in a saved copy. No `.ts` file can import it, so a `node` of its own does. */
function findingsOf({ name, text }: { name: string; text: string }): unknown {
  const code = `
    import { readFileSync } from 'node:fs';
    import { cleanCapture } from ${JSON.stringify(RULES)};
    process.stdout.write(JSON.stringify(cleanCapture(${JSON.stringify(`captures/${name}`)}, readFileSync(0, 'utf8'))));`;
  return JSON.parse(execFileSync('node', ['--input-type=module', '--eval', code, 'a-name-that-rules.mjs-asks-for'], { input: text, encoding: 'utf8' }));
}

/** Reads a file as XML, and gives how many elements each selector finds, and the names at the root. */
function readBack(page: Page, text: string, selectors: string[]): Promise<{ found: number[]; atRoot: string[] }> {
  return page.evaluate(
    ([file, asked]) => {
      const copy = new DOMParser().parseFromString(file, 'application/xml');
      return { found: asked.map((selector) => copy.querySelectorAll(selector).length), atRoot: [...copy.documentElement.children].map(({ localName }) => localName) };
    },
    [text, selectors] as const,
  );
}

test.describe("8. the saved copy of the fake's show holds nothing of the show", () => {
  test.beforeEach(async ({ helper, live }) => {
    await helper.fake.tab(live).to(40_000);
  });

  test('no name, message, item, title or seller, and nothing that was planted', async ({ live }) => {
    const words = [
      standard.title,
      standard.seller,
      ...standard.lineup,
      ...standard.happenings.flatMap((one) => [...('who' in one ? [one.who] : []), ...('text' in one ? [one.text] : [])]),
      ...Object.values(planted),
    ];
    const { text } = await saved(live);
    const [, copy = ''] = text.split('\n-->\n');
    expect(copy).toMatch(/^<html/);
    expect(words.filter((word) => copy.includes(word))).toEqual([]);
  });

  test("the project's own check finds nothing in it", async ({ live }) => {
    const file = await saved(live);
    expect(findingsOf(file)).toEqual([]);
    // The check does look: it finds what is put there.
    expect(findingsOf({ ...file, text: `${file.text}${planted.email}` })).toHaveLength(1);
  });

  test("it has one `video`, and no element of the helper's", async ({ live }) => {
    const { text } = await saved(live);
    expect(await readBack(live, text, ['parsererror', 'video'])).toEqual({ found: [0, 1], atRoot: ['head', 'body'] });
    expect(text).not.toContain('data-whatnot-helper');
  });

  test("a form is copied whole, though its fields stand in for the form's own", async ({ live }) => {
    const stoodIn = await live.evaluate(() => {
      const form = document.createElement('form');
      for (const name of ['attributes', 'childNodes', 'localName', 'id']) {
        const field = document.createElement('input');
        field.name = name;
        form.append(field);
      }
      const [first] = form.children;
      if (first) first.id = 'made-up-field';
      const label = document.createElement('label');
      label.htmlFor = 'made-up-field';
      label.append('Made-up words');
      document.querySelector('main')?.append(label, form);
      return (form.attributes as unknown) === first;
    });
    expect(stoodIn).toBe(true);
    const { text } = await saved(live);
    const [, id = 'none'] = /<label for="(id-\d+)">\n\s+Text \d+\n\s+<\/label>\n\s+<form>/.exec(text) ?? [];
    expect(await readBack(live, text, ['parsererror', 'label + form > input', `label + form > input[id="${id}"]:first-child`])).toMatchObject({ found: [0, 4, 1] });
  });
});
