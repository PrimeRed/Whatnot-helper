// Line 3 of docs/modules/fake-from-capture.md: a new saved copy is
// taken up by one command. In folders of the tests' own.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { make, type Make, outline } from '@/fake-from-capture';
import { at, filed, map, pageOf, savedOf, type Shown } from './stand-ins.testing';
import { takeUp } from './take-up';

let base = '';
beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), 'captured-'));
  mkdirSync(join(base, 'captures'));
  writeFileSync(join(base, 'captures', 'README.md'), 'Whose these are.');
});
afterEach(() => {
  rmSync(base, { recursive: true });
});

const put = (name: string, text: string) => { writeFileSync(join(base, 'captures', name), text); };
function save(shown: Shown, date: Date, change?: (page: Document) => void): string {
  const page = pageOf(shown);
  change?.(page);
  const { name, text } = filed(page, date);
  put(name, text);
  return name;
}
const run = (...names: string[]) => takeUp({ captures: join(base, 'captures'), captured: join(base, 'captured') }, map, names);
/** Every file under the test's folder, with what it holds. */
function files(folder = base): Record<string, string> {
  return Object.assign({}, ...readdirSync(folder, { withFileTypes: true }).map((entry) => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? files(path) : { [path.slice(base.length + 1)]: readFileSync(path, 'utf8') };
  })) as Record<string, string>;
}
const early = { salt: 'one', products: 2 };
const late = { salt: 'two', lines: ['join', 'notice', 'say', 'pinned', 'say', 'say'], products: 7 };

describe('3. a new saved copy is taken up by one command', () => {
  it('writes the make and the outline of the later copy, and no other file, and then has nothing to do', () => {
    save(early, at(20));
    expect(run().code).toBe(0);
    const latest = save(late, at(22));
    const before = files();
    const told = run();
    expect(told.code).toBe(0);
    expect(told.lines).toContain('The same structure.');
    const after = files();
    expect(Object.keys(after).sort()).toEqual([...Object.keys(before)].sort());
    expect(Object.keys(after).filter((file) => after[file] !== before[file]).sort()).toEqual(['captured/make.json', 'captured/outline.txt']);
    const copy = savedOf(pageOf(late), at(22));
    const made = make([copy], map);
    expect(JSON.parse(after['captured/make.json'] ?? '')).toEqual(made.ok && made.value);
    expect((JSON.parse(after['captured/make.json'] ?? '') as Make).copy).toBe(latest);

    expect(run()).toEqual({ code: 0, lines: [`Nothing to do: fakes/captured/ is already of ${latest}.`] });
    expect(files()).toEqual(after);
  });

  it('writes the outline with each place named at its line', () => {
    save(late, at(22));
    run();
    const written = (files()['captured/outline.txt'] ?? '').trimEnd().split('\n');
    expect(written.map((line) => line.replace(/ {2}<- .*$/, ''))).toEqual(outline(savedOf(pageOf(late)).root));
    expect(written.filter((line) => line.includes('<- ')).map((line) => line.trim())).toEqual([
      '<header>  <- head', 'Text  <- title', '<a aria-label="Text" href="https://example.invalid/"></a>  <- seller', 'Number  <- watching',
      '<figure>  <- video', '<section aria-label="Text">  <- chat', '<div role="log" tabindex="0">  <- lines', '<input id="id" type="text"/>  <- box',
      '<section aria-live="polite">  <- auction', '<aside>  <- lineup', '<ul>  <- waiting',
    ]);
  });

  it('with no copy writes nothing and says so', () => {
    const before = files();
    expect(run()).toEqual({ code: 0, lines: ['No copy in captures/ yet.'] });
    expect(files()).toEqual(before);
  });

  it.each(['a-note.txt', 'whatnot-page-2026-01-01-000000.txt', 'whatnot-page-2027-01-01-000000.txt'])('with %s, which is no copy, leaves both files as they were', (name) => {
    save(early, at(20));
    run();
    const latest = save(late, at(22));
    put(name, 'words');
    const before = files();
    expect(run()).toEqual({ code: 1, lines: [`${name} is no copy: it does not begin as Capture writes one.`, 'Nothing was written.'] });
    const lines = readFileSync(join(base, 'captures', latest), 'utf8').split('\n');
    put(name, [...lines.slice(0, 30), 'words', ...lines.slice(30)].join('\n'));
    before[`captures/${name}`] = readFileSync(join(base, 'captures', name), 'utf8');
    expect(run()).toEqual({ code: 1, lines: [`${name} is no copy: its line 31 is out of form.`, 'Nothing was written.'] });
    expect(files()).toEqual(before);
  });

  it('with a later copy in which a place is not found, leaves both files as they were, and names the place', () => {
    save(early, at(20));
    run();
    const latest = save(late, at(22), (page) => { page.querySelector('[role="log"]')?.removeAttribute('role'); });
    const before = files();
    expect(run()).toEqual({ code: 1, lines: [`In ${latest} the map finds \`lines\` 0 times, and has to find it once.`, 'Nothing was written.'] });
    expect(files()).toEqual(before);
  });

  it('with a later copy that has another tab open, writes the page of the one before it, and names the one passed over', () => {
    save(early, at(20));
    run();
    const latest = save(late, at(22));
    const sales = save({ salt: 'three', auction: 'sold', tab: 'sales' }, at(23));
    const passed = `Passed over: ${sales}, which is later. Another tab than the products' is open in it.`;
    const told = run();
    expect(told.code).toBe(0);
    expect(told.lines[0]).toContain(`${latest}, made 2026-12-22`);
    expect(told.lines[1]).toBe(passed);
    expect(told.lines).toContain(`From a later copy: sold, from ${sales}.`);
    expect(told.lines.join()).not.toContain('From an older copy');
    const after = files();
    expect((JSON.parse(after['captured/make.json'] ?? '') as Make).copy).toBe(latest);
    expect((after['captured/outline.txt'] ?? '').replace(/ {2}<- .*$/gm, '').trimEnd().split('\n')).toEqual(outline(savedOf(pageOf(late)).root));

    expect(run()).toEqual({ code: 0, lines: [`Nothing to do: fakes/captured/ is already of ${latest}.`, passed] });
    expect(files()).toEqual(after);
  });

  it('with a place not found in the copy that gives the page, names that copy and the one passed over', () => {
    const page = save(late, at(22), (broken) => { broken.querySelector('[role="log"]')?.removeAttribute('role'); });
    const sales = save({ tab: 'sales' }, at(23));
    expect(run()).toEqual({
      code: 1,
      lines: [
        `In ${page} the map finds \`lines\` 0 times, and has to find it once.`,
        `Passed over: ${sales}, which is later. Another tab than the products' is open in it.`,
        'Nothing was written.',
      ],
    });
  });

  it('takes a copy up also where the one before is no longer there, and says so', () => {
    const gone = save(early, at(20));
    run();
    rmSync(join(base, 'captures', gone));
    const latest = save(late, at(22));
    const told = run();
    expect(told.code).toBe(0);
    expect(told.lines).toContain(`Against nothing: ${gone}, which the make was of, is not in captures/.`);
    expect((JSON.parse(files()['captured/make.json'] ?? '') as Make).copy).toBe(latest);
  });

  it('given two names prints each difference between the two, and writes nothing', () => {
    const [a, b] = [save(early, at(20)), save(late, at(22), (page) => { page.querySelector('h1')?.replaceChildren(); page.querySelector('aside')?.setAttribute('role', 'list'); })];
    const before = files();
    const told = run(a, b);
    expect(told.code).toBe(0);
    expect(told.lines).toEqual([
      `${b} against ${a}: 2 differences.`,
      expect.stringMatching(/^1\. In the head, gone: a text\. At html > body > main > header > h1, line \d+ of the earlier outline\.$/),
      expect.stringMatching(/^2\. In the lineup, changed: <aside> with \d+ inside, now <aside role="list">\. At html > body > main > aside, line \d+ of the later outline\.$/),
    ]);
    expect(run(b, a).lines).toEqual([`${b} against ${a}: 2 differences.`, ...told.lines.slice(1)]);
    expect(run(a, a).lines).toEqual([`${a} against ${a}.`, 'The same structure.']);
    expect(files()).toEqual(before);
  });

  it('given one name, or one that is not there, says what it takes', () => {
    const name = save(early, at(20));
    expect(run(name)).toEqual({ code: 1, lines: ['Give no name, to take the latest copy up, or the names of two copies in captures/, to compare them.'] });
    expect(run(name, 'gone.txt')).toEqual({ code: 1, lines: ['gone.txt is not in captures/.'] });
  });
});

describe("3. the project's own page", () => {
  const root = join(import.meta.dirname, '..', '..');

  it("passes over the owner's copy with \"Sold\" open, and takes the page from the one before it", async () => {
    const [products, sales] = ['whatnot-page-2026-12-23-211130.txt', 'whatnot-page-2026-12-23-232641.txt'];
    for (const name of [products, sales]) put(name, readFileSync(join(root, 'captures', name), 'utf8'));
    const { whatnot } = await import('@/fake-from-capture');
    const told = takeUp({ captures: join(base, 'captures'), captured: join(base, 'captured') }, whatnot);
    expect(told.code).toBe(0);
    expect(told.lines).toContain(`Passed over: ${sales}, which is later. Another tab than the products' is open in it.`);
    expect((JSON.parse(files()['captured/make.json'] ?? '') as Make).copy).toBe(products);
  });

  it.each([
    ['none', 'aria-selected="true"', 'aria-selected="false"'],
    // The first that is shut is before "Sold", and the second is "Auction".
    ['two, of which one is "Auction",', /(aria-selected="false"[^]*?)aria-selected="false"/, '$1aria-selected="true"'],
  ])('does not pass over a copy with %s of its tabs open, which the map does not know', async (_, from, to) => {
    const [products, sales] = ['whatnot-page-2026-12-23-211130.txt', 'whatnot-page-2026-12-23-232641.txt'];
    put(products, readFileSync(join(root, 'captures', products), 'utf8'));
    const text = readFileSync(join(root, 'captures', sales), 'utf8');
    const tabs = text.indexOf('<div role="tablist">');
    put(sales, text.slice(0, tabs) + text.slice(tabs).replace(from, to));
    const { whatnot } = await import('@/fake-from-capture');
    expect(takeUp({ captures: join(base, 'captures'), captured: join(base, 'captured') }, whatnot)).toEqual({
      code: 1,
      lines: [`In ${sales} the map finds \`waiting\` 0 times, and has to find it once.`, 'Nothing was written.'],
    });
  });

  it('is what the command writes from the copies that its make names', async () => {
    const held = Object.fromEntries(readdirSync(join(root, 'fakes', 'captured')).map((name) => [`captured/${name}`, readFileSync(join(root, 'fakes', 'captured', name), 'utf8')]));
    const { copy, from } = JSON.parse(held['captured/make.json'] ?? '') as Make;
    for (const name of new Set([copy, ...Object.values(from)])) put(name, readFileSync(join(root, 'captures', name), 'utf8'));
    const { whatnot } = await import('@/fake-from-capture');
    expect(takeUp({ captures: join(base, 'captures'), captured: join(base, 'captured') }, whatnot).code).toBe(0);
    expect(Object.fromEntries(Object.entries(files()).filter(([name]) => name.startsWith('captured/')))).toEqual(held);
  });
});
