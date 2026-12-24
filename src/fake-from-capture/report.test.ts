// Line 4 of docs/modules/fake-from-capture.md: each line of the report
// of a take-up.
import { describe, expect, it } from 'vitest';
import { make, type Make, type Saved } from '@/fake-from-capture';
import { reportOf } from './report';
import { at, map, pageOf, savedOf, type Shown } from './stand-ins.testing';

/** One element of a page, which has to be there. */
function find(page: ParentNode, selector: string): Element {
  const found = page.querySelector(selector);
  if (!found) throw new Error(`the test's page has no ${selector}`);
  return found;
}

const copy = (shown: Shown, date: Date, change?: (page: Document) => void): Saved => {
  const page = pageOf(shown);
  change?.(page);
  return savedOf(page, date);
};
function madeOf(...copies: Saved[]): Make {
  const made = make(copies, map);
  if (!made.ok) throw new Error('no make');
  return made.value;
}
/** The report of taking up `later`, over the make of `earlier`. */
const report = (later: Saved, earlier?: Saved): string[] =>
  reportOf({ copy: later, made: madeOf(later, ...(earlier ? [earlier] : [])), before: earlier && { copy: earlier, made: madeOf(earlier) } }, map);

const [first, second] = ['whatnot-page-2026-12-20-184530.txt', 'whatnot-page-2026-12-22-184530.txt'];

describe('4. the report', () => {
  it('of the first copy: its top, and what no copy shows', () => {
    expect(report(copy({ lines: ['say', 'join'] }, at(20)))).toEqual([
      `${first}, made 2026-12-20 at 18:45 by Whatnot-helper 0.1.0: 46 elements.`,
      'The first copy.',
      'Every place found.',
      'In no copy: notice, sold, unsold, idle.',
    ]);
  });

  it('of one with the same structure, with kinds from the older', () => {
    const lines = report(copy({ lines: ['say', 'pinned', 'join', 'notice'], auction: 'selling' }, at(22)), copy({}, at(20)));
    expect(lines.slice(1)).toEqual(['The same structure.', 'Every place found.', 'In no copy: sold, unsold, idle.']);
    expect(lines[0]).toContain(second);
    expect(report(copy({ lines: ['say', 'pinned'], auction: 'idle' }, at(22)), copy({}, at(20)))).toContain(`From an older copy: join, from ${first}; notice, from ${first}; selling, from ${first}.`);
  });

  it('says how many frames were not read, only where there are any', () => {
    const framed = (count: number) => copy({}, at(20), (page) => { for (let turn = 0; turn < count; turn += 1) find(page, 'footer').append(page.createElement('iframe')); });
    expect(report(framed(2))[1]).toBe('Not read: 2 frames or walled-off parts. What is inside them is in no copy.');
    expect(report(framed(1))[1]).toBe('Not read: 1 frame or walled-off part. What is inside it is in no copy.');
    expect(report(framed(0)).join()).not.toContain('Not read');
  });

  it('names each difference in its part or elsewhere, with its line in the right outline', () => {
    const lines = report(
      copy({}, at(22), (page) => {
        const log = find(page, '[role="log"]');
        const around = page.createElement('article');
        log.replaceWith(around);
        around.append(log);
        find(page, 'nav b').remove();
        const figure = find(page, 'video');
        figure.setAttribute('aria-hidden', 'true');
      }),
      copy({}, at(20)),
    );
    expect(lines[1]).toBe(`Against ${first}: 3 differences.`);
    expect(lines.slice(2, 5).map((line) => line.replace(/^\d\. /, '')).sort()).toEqual([
      'Elsewhere, gone: <b>. At html > body > nav > a > b, line 11 of the earlier outline.',
      'In the chat, deeper: <div role="log" tabindex="0"> with 10 inside, now inside a new <article>. At html > body > main > section > article > div, line 28 of the later outline.',
      'In the video, changed: <video>, now <video aria-hidden="true">. At html > body > main > figure > video, line 24 of the later outline.',
    ]);
  });

  it('names a place at another spot, where two parts changed places and the structure is the same', () => {
    const lines = report(copy({}, at(22), (page) => { find(page, 'main').prepend(find(page, 'aside')); }), copy({}, at(20)));
    expect(lines).toContain('The same structure.');
    expect(lines.at(-1)).toBe('At another spot: head, video, chat, auction, lineup, title, seller, watching, lines, box, waiting.');
    expect(report(copy({ salt: 'other', lines: ['say', 'pinned', 'notice', 'join', 'say'] }, at(22)), copy({}, at(20))).join()).not.toContain('At another spot');
  });

  it('names a spot whose text is of another kind than before', () => {
    const lines = report(copy({}, at(22), (page) => { find(page, 'time').textContent = 'soon'; find(page, 'header p').textContent = 'many'; }), copy({}, at(20)));
    expect(lines).toContain('The same structure.');
    expect(lines.at(-1)).toBe('Another kind of text: watching: Number before, Text now; left, in selling: Time before, Text now.');
  });
});
