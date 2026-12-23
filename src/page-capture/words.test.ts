// Line 1 of docs/modules/page-capture.md: no text that was on the
// page is in the copy, and a made-up one stands in its place.
import { describe, expect, it } from 'vitest';
import { scrub } from '@/page-capture';
import { bodyOf, copyOf, find, LABELS, pageOf } from './stand-ins.testing';

describe('1. the copy holds no text that was on the page', () => {
  it('no name, message, price or title', () => {
    const page = '<h1>Vintage Zenith</h1><ul><li><b>rolf_h</b> <span>is it running</span></li></ul><p>Sold for $25</p>';
    const lines = copyOf(page).lines.join('\n');
    for (const word of ['Vintage', 'Zenith', 'rolf', 'is it', 'running', 'Sold', '25']) expect(lines).not.toContain(word);
  });

  it.each(LABELS)('no word of a label in %s', (label) => {
    expect(bodyOf(`<div ${label}="Zenith of rolf_h"></div>`)).toEqual([`<div ${label}="Text 1"></div>`]);
  });

  it('nothing typed into a field', () => {
    const page = pageOf('<input><textarea></textarea><select><option>a</option></select>');
    (find(page, 'input') as HTMLInputElement).value = 'typed-one';
    (find(page, 'textarea') as HTMLTextAreaElement).value = 'typed-two';
    const { lines, took } = scrub(page.documentElement);
    expect(lines.join('\n')).not.toContain('typed');
    expect(took.texts).toBe(1);
  });

  it('numbers texts and labels alike, from 1 in the order of the page', () => {
    expect(bodyOf('<p title="a">b<i aria-label="c" alt="d">e</i>f</p><p>b</p>')).toEqual([
      '<p title="Text 1">', 'Text 2', '<i aria-label="Text 3" alt="Text 4">', 'Text 5', '</i>', 'Text 6', '</p>',
      '<p>', 'Text 7', '</p>',
    ]);
  });

  it.each([
    ['0:27', 'Time'], ['1:02:33', 'Time'], ['\n 0:27 ', 'Time'],
    ['$25', 'Money'], ['25 €', 'Money'], ['$1,204.50', 'Money'], ['£ 3', 'Money'],
    ['132', 'Number'], ['1,204', 'Number'], ['1.2K', 'Number'], ['50%', 'Number'], ['-3', 'Number'], ['99+', 'Number'],
    ['joined', 'Text'], ['3 bids', 'Text'], ['Sold for $25', 'Text'], ['$', 'Text'], ['25 $ 25', 'Text'], ['at 0:27', 'Text'], ['0:27:', 'Text'], ['5m', 'Text'], ['2 k', 'Text'], ['-', 'Text'],
  ])('writes %j as a %s, as a text and as a label', (text, kind) => {
    expect(bodyOf(`<p title="${text}">${text}</p>`)).toEqual([`<p title="${kind} 1">`, `${kind} 2`, '</p>']);
  });

  it('gives two texts side by side a line each', () => {
    const page = pageOf('<p></p>');
    find(page, 'p').append('rolf', '_h');
    expect(scrub(page.documentElement).lines.filter((line) => line.includes('Text'))).toEqual(['   Text 1', '   Text 2']);
  });

  it('gives white space alone no line and no number', () => {
    expect(bodyOf('<p> \n\t&nbsp;</p><p>a</p>')).toEqual(['<p></p>', '<p>', 'Text 1', '</p>']);
  });

  it('keeps an empty label empty, and counts it as no text', () => {
    const { lines, took } = copyOf('<img alt=""><img alt=" ">');
    expect(lines.filter((line) => line.includes('alt=""'))).toHaveLength(2);
    expect(took.texts).toBe(0);
  });
});
