// Line 2 of docs/modules/fake-from-capture.md, its first half: a copy
// is read back whole.
import { describe, expect, it } from 'vitest';
import { type El, read, type Txt } from '@/fake-from-capture';
import { scrub } from '@/page-capture';
import { at, filed, pageOf } from './stand-ins.testing';
import { elementAt, elements } from './tree';

/** One element of a page, which has to be there. */
function find(page: ParentNode, selector: string): Element {
  const found = page.querySelector(selector);
  if (!found) throw new Error(`the test's page has no ${selector}`);
  return found;
}

/** The copy's own lines, written again from the tree. */
function linesOf(node: El | Txt, closed: ReadonlySet<string>, depth = 0): string[] {
  const indent = ' '.repeat(depth);
  if ('text' in node) return [`${indent}${node.text} ${String(node.n)}`];
  const opening = `${node.name}${Object.entries(node.attrs).map(([name, value]) => ` ${name}="${value}"`).join('')}`;
  if (node.kids.length === 0) return [closed.has(node.name) ? `${indent}<${opening}/>` : `${indent}<${opening}></${node.name}>`];
  return [`${indent}<${opening}>`, ...node.kids.flatMap((kid) => linesOf(kid, closed, depth + 1)), `${indent}</${node.name}>`];
}

describe('2. a copy is read back whole', () => {
  it('element for element: names, attributes, order, depth, and each text with its kind and number', () => {
    const page = pageOf();
    find(page, 'main').setAttribute('inert', '');
    const { name, text, took } = filed(page, at(22, 18, 45));
    const saved = read(name, text);
    if (!saved.ok) throw new Error('not read');
    expect(linesOf(saved.value.root, new Set(['img', 'input']))).toEqual(scrub(page.documentElement).lines);
    expect(saved.value).toMatchObject({ name: 'whatnot-page-2026-12-22-184530.txt', made: '2026-12-22 18:45', version: '0.1.0', took });
    const nested = elements((element, above) => element.name === 'div' && above.at(-1)?.name === 'p')(saved.value.root);
    expect(nested).toHaveLength(1);
    expect(elementAt(saved.value.root, nested[0]?.way ?? [])?.kids).toEqual([{ text: 'Text', n: expect.any(Number) as number }]);
  });

  it('gives what was not read, where the top says it', () => {
    const page = pageOf();
    find(page, 'footer').append(page.createElement('iframe'));
    const { name, text } = filed(page);
    expect(read(name, text)).toMatchObject({ ok: true, value: { took: { unread: 1 } } });
  });

  it('reads one element that holds what HTML never closes', () => {
    const page = pageOf();
    find(page, 'input').append(page.createElement('i'));
    const { name, text } = filed(page);
    expect(read(name, text)).toMatchObject({ ok: true });
  });

  const { text } = filed(pageOf());
  const top = text.split('\n').indexOf('-->') + 1;

  it.each([
    ['nothing', ''],
    ['no top', text.split('\n').slice(top).join('\n')],
    ['another top', text.replace('It was sent nowhere', 'It was sent somewhere')],
    ['a top with no end', text.replace('-->', '')],
  ])('refuses a file with %s', (_, wrong) => {
    expect(read('a.txt', wrong)).toEqual({ ok: false, reason: { kind: 'no-top' } });
  });

  it.each([
    ['a text of no kind', '   Text 1', '   joined'],
    ['a level left out', '   Text 1', '    Text 1'],
    ['a line of two things', '   Text 1', '   Text 1 Text 2'],
    ['an attribute with no quotes', '  <title>', '  <title role=main>'],
    ['the closing of another element', '  </title>', '  </nav>'],
    ['a closing too early', '   Text 1', ' </head>'],
  ])('refuses %s, and names the line', (_, was, is) => {
    const lines = text.split('\n');
    const wrong = lines.indexOf(was);
    expect(wrong).toBeGreaterThan(top);
    lines[wrong] = is;
    expect(read('a.txt', lines.join('\n'))).toEqual({ ok: false, reason: { kind: 'bad-line', line: wrong + 1 } });
  });

  it('refuses a copy that breaks off, one with a second page under it, and one with a top alone', () => {
    const lines = text.trimEnd().split('\n');
    const reasonOf = (made: string[]) => read('a.txt', made.join('\n'));
    expect(reasonOf(lines.slice(0, -1))).toEqual({ ok: false, reason: { kind: 'bad-line', line: lines.length } });
    expect(reasonOf([...lines, '<html></html>'])).toEqual({ ok: false, reason: { kind: 'bad-line', line: lines.length + 1 } });
    expect(reasonOf(lines.slice(0, top))).toEqual({ ok: false, reason: { kind: 'bad-line', line: top + 1 } });
  });
});
