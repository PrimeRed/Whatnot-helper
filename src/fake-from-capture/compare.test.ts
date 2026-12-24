// Line 4 of docs/modules/fake-from-capture.md: what changed in
// structure between two saved copies, and nothing else.
import { describe, expect, it } from 'vitest';
import { compare, type Difference, outline } from '@/fake-from-capture';
import { kindsOfLine, pageOf, savedOf } from './stand-ins.testing';

/** One element of a page, which has to be there. */
function find(page: ParentNode, selector: string): Element {
  const found = page.querySelector(selector);
  if (!found) throw new Error(`the test's page has no ${selector}`);
  return found;
}

const rootOf = (page: Document) => savedOf(page).root;
const many = (length: number) => Array.from({ length }, (_, at) => kindsOfLine[at % kindsOfLine.length] ?? 'say');

/** Two copies of one page, with other words, names and numbers, the later one changed. */
function changed(...changes: ((page: Document) => void)[]) {
  const before = rootOf(pageOf({ salt: 'one', lines: many(9), products: 2 }));
  const page = pageOf({ salt: 'other', lines: many(30), products: 5 });
  for (const change of changes) change(page);
  const after = rootOf(page);
  return { found: compare(before, after), before: outline(before), after: outline(after) };
}

const one = {
  added: (page: Document) => { const added = page.createElement('dialog'); added.append(page.createElement('hr'), 'a'); find(page, 'main').append(added); },
  addedAlone: (page: Document) => { const added = page.createElement('s'); added.append('a'); find(page, 'figure').append(added); },
  takenOut: (page: Document) => { find(page, 'nav a').remove(); },
  role: (page: Document) => { find(page, 'aside').setAttribute('role', 'list'); },
  around: (page: Document) => { const log = find(page, '[role="log"]'); const around = page.createElement('article'); log.replaceWith(around); around.append(log); },
  aroundSome: (page: Document) => { const around = page.createElement('article'); const section = find(page, 'main > section'); around.append(...section.childNodes); section.append(around); },
  unwrapped: (page: Document) => { const figure = find(page, 'figure'); figure.replaceWith(...figure.childNodes); },
  textGone: (page: Document) => { find(page, 'h1').replaceChildren(); },
  newLine: (page: Document) => { const said = page.createElement('div'); said.append(page.createElement('img')); find(page, '[role="log"]').append(said); },
};

describe('4. what changed in structure between two copies', () => {
  it('nothing, where only words, class names, ids and numbers of lines and products did', () => {
    expect(changed().found).toEqual([]);
  });

  it.each<[string, (page: Document) => void, Partial<Difference>, string]>([
    ['an element added', one.added, { what: 'new', thing: '<dialog>', inside: 1, way: ['html', 'body', 'main', 'dialog'] }, '<dialog>'],
    ['an element added where there was one', one.addedAlone, { what: 'new', thing: '<s>', inside: 0, way: ['html', 'body', 'main', 'figure', 's'] }, '<s>'],
    ['an element taken out', one.takenOut, { what: 'gone', thing: '<a href="https://example.invalid/">', inside: 1, way: ['html', 'body', 'nav', 'a'] }, '<a href="https://example.invalid/">'],
    ['a role given', one.role, { what: 'changed', thing: '<aside>', now: '<aside role="list">', way: ['html', 'body', 'main', 'aside'] }, '<aside role="list">'],
    ['an element put around a part', one.around, { what: 'deeper', thing: '<div role="log" tabindex="0">', now: '<article>', inside: 10, way: ['html', 'body', 'main', 'section', 'article', 'div'] }, '<div role="log" tabindex="0">'],
    ['an element put around several', one.aroundSome, { what: 'deeper', now: '<article>', inside: 10 }, '<div role="log" tabindex="0">'],
    ['an element taken from around a part', one.unwrapped, { what: 'shallower', thing: '<video>', now: '<figure>', way: ['html', 'body', 'main', 'video'] }, '<video></video>'],
    ['a text gone from an element', one.textGone, { what: 'gone', thing: 'a text', inside: 0, way: ['html', 'body', 'main', 'header', 'h1'] }, 'Text'],
    ['a kind of line not seen before', one.newLine, { what: 'new', thing: '<div>', inside: 1, way: ['html', 'body', 'main', 'section', 'div', 'div'] }, '<div>'],
  ])('%s is one difference, of its kind and at its place', (_, change, expected, line) => {
    const { found, before, after } = changed(change);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject(expected);
    expect((expected.what === 'gone' ? before : after)[(found[0]?.line ?? 0) - 1]?.trim()).toBe(line);
  });

  it('three changes are three', () => {
    expect(changed(one.added, one.role, one.textGone).found.map(({ what }) => what).sort()).toEqual(['changed', 'gone', 'new']);
    expect(changed(one.around, one.newLine, one.takenOut).found).toHaveLength(3);
    expect(changed(one.takenOut, one.unwrapped, one.newLine).found.map(({ what }) => what).sort()).toEqual(['gone', 'new', 'shallower']);
  });

  it('names what changed in the body, however much of it did, and not the body', () => {
    const { found } = changed((page) => {
      for (const part of ['main', 'nav', 'footer']) find(page, part).remove();
      find(page, 'body').append(page.createElement('hr'));
    });
    expect(found.map(({ what, thing }) => `${what} ${thing}`).sort()).toEqual(['gone <footer>', 'gone <main>', 'gone <nav>', 'new <hr>']);
  });

  it('sees no change of order', () => {
    expect(changed((page) => { find(page, 'main').prepend(find(page, 'aside')); }).found).toEqual([]);
  });
});

describe('4. the outline', () => {
  it('folds 300 lines of chat of four kinds to four elements, each with how many', () => {
    const lines = outline(rootOf(pageOf({ lines: many(300) })));
    const chat = lines.slice(lines.findIndex((line) => line.includes('role="log"')) + 1);
    const depth = chat[0]?.search(/\S/) ?? 0;
    const kinds = chat.slice(0, chat.findIndex((line) => line.search(/\S/) < depth)).filter((line) => line.search(/\S/) === depth && !line.trim().startsWith('</'));
    expect(kinds.map((line) => line.trim())).toEqual(['<div> x75', '<div> x75', '<p> x75', '<div role="note"> x75']);
  });

  it('is in the copy\'s own form, with a text as the kinds seen and made-up values with no number', () => {
    const page = new DOMParser().parseFromString('<!doctype html><ul><li title="a"><b>1</b><br></li><li title="$2"><b>a</b><br></li></ul><label for="x">a</label><i id="x"></i>', 'text/html');
    expect(outline(rootOf(page))).toEqual([
      '<html>', ' <head></head>', ' <body>', '  <ul>', '   <li title="Text|Money"> x2', '    <b>', '     Number|Text', '    </b>', '    <br/>', '   </li>', '  </ul>',
      '  <label for="id">', '   Text', '  </label>', '  <i id="id"></i>', ' </body>', '</html>',
    ]);
  });

  it('says from how few to how many, where that differs inside what is alike', () => {
    const page = new DOMParser().parseFromString('<!doctype html><ul><li>a</li></ul><ul><li>a</li><li>a</li><li>a</li></ul>', 'text/html');
    expect(outline(rootOf(page)).slice(3, 5)).toEqual(['  <ul> x2', '   <li> x1-3']);
  });
});
