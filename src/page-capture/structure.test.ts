// Line 3 of docs/modules/page-capture.md: the copy shows the page's
// structure.
import { describe, expect, it } from 'vitest';
import { scrub } from '@/page-capture';
import { bodyOf, copyOf, find, LABELS, pageOf, readBack, treeOf } from './stand-ins.testing';

const POINTERS = [
  'for', 'list', 'form', 'headers', 'aria-labelledby', 'aria-describedby', 'aria-controls',
  'aria-owns', 'aria-activedescendant', 'aria-details', 'aria-errormessage',
];
const FLAGS = ['hidden', 'disabled', 'checked', 'selected', 'readonly', 'required', 'multiple', 'open', 'inert'];

describe('3. the copy shows the structure of the page', () => {
  it('each element by its name, in its order and at its depth', () => {
    const page = pageOf('<main><h1>a</h1><ul><li>b<br>c</li><li><b><i>d</i></b></li></ul><hr></main><x-row><input></x-row>');
    expect(treeOf(readBack(scrub(page.documentElement)).documentElement)).toEqual(treeOf(page.documentElement));
  });

  it('a `div` that the page has inside a `p`, inside it', () => {
    const page = pageOf('<p></p>');
    const div = page.createElement('div');
    div.append('a');
    find(page, 'p').append(div);
    const copy = readBack(scrub(page.documentElement));
    expect(find(copy, 'p > div').textContent.trim()).toBe('Text 1');
  });

  it('what a script put inside an element that HTML never closes', () => {
    const page = pageOf('<input>');
    find(page, 'input').append(page.createElement('i'));
    expect(find(readBack(scrub(page.documentElement)), 'input > i').localName).toBe('i');
  });

  it('a line to a thing, one space deeper at each level', () => {
    expect(copyOf('<ul><li>a<br></li></ul>').lines).toEqual([
      '<html>', ' <head></head>', ' <body>', '  <ul>', '   <li>', '    Text 1', '    <br/>', '   </li>', '  </ul>', ' </body>', '</html>',
    ]);
  });

  it.each([
    ['role="img banana button"', 'role="img button"'],
    ['role="LISTITEM"', 'role="listitem"'],
    ['type="submit"', 'type="submit"'],
    ['dir="rtl"', 'dir="rtl"'],
    ['contenteditable="true"', 'contenteditable="true"'],
    ['contenteditable=""', 'contenteditable=""'],
    ['aria-hidden="true"', 'aria-hidden="true"'],
    ['aria-expanded="false"', 'aria-expanded="false"'],
    ['aria-selected="true"', 'aria-selected="true"'],
    ['aria-checked="mixed"', 'aria-checked="mixed"'],
    ['aria-pressed="mixed"', 'aria-pressed="mixed"'],
    ['aria-disabled="true"', 'aria-disabled="true"'],
    ['aria-busy="true"', 'aria-busy="true"'],
    ['aria-modal="true"', 'aria-modal="true"'],
    ['aria-atomic="true"', 'aria-atomic="true"'],
    ['aria-live="polite"', 'aria-live="polite"'],
    ['aria-haspopup="menu"', 'aria-haspopup="menu"'],
    ['aria-current="page"', 'aria-current="page"'],
    ['aria-orientation="vertical"', 'aria-orientation="vertical"'],
    ['tabindex="-1"', 'tabindex="-1"'],
    ['aria-level="2"', 'aria-level="2"'],
    ['colspan="3"', 'colspan="3"'],
    ['rowspan="12"', 'rowspan="12"'],
  ])('keeps %s as %s', (written, kept) => {
    expect(bodyOf(`<div ${written}></div>`)).toEqual([`<div ${kept}></div>`]);
  });

  it.each([
    'role="banana"', 'role=""', 'type="banana"', 'dir="up"', 'contenteditable="banana"', 'aria-live="loud"', 'aria-hidden="1"',
    'colspan="1e9"', 'colspan="1000"', 'tabindex="1.5"', 'tabindex=""', 'rowspan="two"',
  ])('leaves out %s, of which nothing is on the list', (written) => {
    expect(bodyOf(`<div ${written}></div>`)).toEqual(['<div></div>']);
  });

  it.each(FLAGS)('writes the flag %s with no value', (flag) => {
    expect(bodyOf(`<div ${flag}="banana"></div>`)).toEqual([`<div ${flag}=""></div>`]);
  });

  it('has the attribute of each label at its place', () => {
    const page = pageOf(`<ul>${LABELS.map((label) => `<li ${label}="a"></li>`).join('')}</ul>`);
    const items = [...readBack(scrub(page.documentElement)).querySelectorAll('li')];
    expect(items.map((item) => [...item.attributes].map(({ name }) => name))).toEqual(LABELS.map((label) => [label]));
  });

  it('a label finds its field, and a field its names, by made-up ids', () => {
    const copy = readBack(copyOf('<label for="f">a</label><i id="n1">b</i><input id="f" aria-labelledby="n1 gone n2"><b id="n2">c</b>'));
    const at = (selector: string, attribute: string) => find(copy, selector).getAttribute(attribute);
    expect(at('i', 'id')).toBe('id-1');
    expect(at('input', 'id')).toBe('id-2');
    expect(at('b', 'id')).toBe('id-3');
    expect(at('label', 'for')).toBe('id-2');
    expect(at('input', 'aria-labelledby')).toBe('id-1 id-3');
  });

  it.each(POINTERS)('%s follows to what it found', (pointer) => {
    expect(bodyOf(`<div ${pointer}="real"></div><p id="real"></p>`)).toEqual([`<div ${pointer}="id-1"></div>`, '<p id="id-1"></p>']);
  });

  it.each(POINTERS)('%s is left out where it found nothing', (pointer) => {
    expect(bodyOf(`<div ${pointer}="real"></div><p id="other"></p>`)).toEqual(['<div></div>', '<p></p>']);
  });

  it('leaves out a pointer to what the copy has not', () => {
    expect(bodyOf('<svg aria-labelledby="t"><title id="t">a</title></svg><p aria-describedby="s"></p><style id="s"></style>')).toEqual(['<svg></svg>', '<p></p>']);
  });

  it('gives the made-up id to the first of two with one id, as the page finds it', () => {
    expect(bodyOf('<p id="a"></p><i id="a"></i><label for="a"></label>')).toEqual(['<p id="id-1"></p>', '<i></i>', '<label for="id-1"></label>']);
  });

  it('takes the whole of a `for` as one id, and that of an `output` as a list', () => {
    expect(bodyOf('<b id="a"></b><i id="b"></i><label for="a b"></label><output for="a b"></output>')).toEqual([
      '<b id="id-1"></b>', '<i id="id-2"></i>', '<label></label>', '<output for="id-1 id-2"></output>',
    ]);
  });
});
