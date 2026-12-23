// Acceptance lines 1 to 3: the first phase, walked through as the owner
// will. The first copy stands for the private show, the second for the
// real one, with chat and an auction on.
import { execFileSync } from 'node:child_process';
import { expect, test as base, type Download, type Page } from '@playwright/test';
import { addresses, planted, standard } from '../../fakes/whatnot/index';
import { saved } from '../page-capture/saved';
import { loaded, type Loaded } from '../shell/loaded';

const MARK = 'data-whatnot-helper';
const RULES = new URL('../../tools/checks/rules.mjs', import.meta.url).href;

type Saved = Awaited<ReturnType<typeof saved>>;

const test = base.extend<{ helper: Loaded }>({
  helper: async ({}, use) => {
    const helper = await loaded();
    await use(helper);
    await helper.close();
  },
});

/** Every name and word of the show, whether the show has come to it or not. */
const ofTheShow = [
  standard.title,
  standard.seller,
  ...standard.lineup,
  ...standard.happenings.flatMap((one) => [...('who' in one ? [one.who] : []), ...('text' in one ? [one.text] : [])]),
  ...Object.values(planted),
];

/** Presses Capture, and sees that the browser asks for nothing until the file is saved. */
async function pressed({ context }: Loaded, page: Page): Promise<Saved> {
  const asked: string[] = [];
  const count = (request: { url(): string }) => asked.push(request.url());
  context.on('request', count);
  const file = await saved(page);
  // One of the test's own, which comes after any that the press made.
  await page.evaluate(() => fetch('/made-up/logo.svg'));
  context.off('request', count);
  expect(asked).toEqual([new URL('/made-up/logo.svg', addresses.live).href]);
  return file;
}

/** What is under a file's top: the copy itself. */
function copyOf({ text }: Saved): string {
  const [, copy = ''] = text.split('\n-->\n');
  expect(copy).toMatch(/^<html/);
  return copy;
}

const madeUpTexts = (copy: string): number => copy.match(/\b(?:Text|Number|Money|Time) \d+\b/g)?.length ?? 0;

/** What the project's own check finds in a file of `captures/`. No `.ts` file can import it, so a `node` of its own does. */
function findingsOf({ name, text }: Saved): unknown {
  const code = `
    import { readFileSync } from 'node:fs';
    import { cleanCapture } from ${JSON.stringify(RULES)};
    process.stdout.write(JSON.stringify(cleanCapture(${JSON.stringify(`captures/${name}`)}, readFileSync(0, 'utf8'))));`;
  return JSON.parse(execFileSync('node', ['--input-type=module', '--eval', code, 'a-name-that-rules.mjs-asks-for'], { input: text, encoding: 'utf8' }));
}

test('1 to 3. the owner comes to the show, presses Capture twice, and finds nothing of the show in either file', async ({ helper }) => {
  const page = await helper.context.newPage();
  const downloads: Download[] = [];
  page.on('download', (download) => downloads.push(download));

  await page.goto(addresses.elsewhere);
  // An ask of the test's own comes back after any that the script sent
  // as it started: a mark would be there by then, and the move that
  // follows is one that the script lives through.
  expect(await helper.inScript(page, "chrome.runtime.sendMessage({ kind: 'shell.hello' })")).toMatchObject({ ok: false });
  await expect(helper.mark(page)).not.toHaveAttribute(MARK);

  const loads: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) loads.push(request.url());
  });
  await page.getByRole('banner').getByRole('link').click();
  await expect(page).toHaveURL(addresses.live);
  await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
  expect(loads).toEqual([]);

  const first = await pressed(helper, page);
  expect(downloads).toHaveLength(1);

  await helper.fake.tab(page).to(40_000);
  const second = await pressed(helper, page);
  expect(downloads).toHaveLength(2);

  for (const file of [first, second]) {
    const copy = copyOf(file);
    expect(ofTheShow.filter((word) => copy.includes(word))).toEqual([]);
    expect(copy.match(/<video\b/g) ?? []).toHaveLength(1);
    expect(findingsOf(file)).toEqual([]);
    // The check does look: it finds what is put there.
    expect(findingsOf({ ...file, text: `${file.text}${planted.email}` })).toHaveLength(1);
  }
  expect(madeUpTexts(copyOf(second))).toBeGreaterThan(madeUpTexts(copyOf(first)));

  expect(helper.fake.refused()).toEqual([]);
});
