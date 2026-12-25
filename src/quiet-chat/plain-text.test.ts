// Line 4 of docs/modules/quiet-chat.md: what strangers write is shown
// as plain text, whatever it holds (D15).
import { describe, expect, it } from 'vitest';
import type { Line } from '@/page-chat';
import { inside, join, list, notice, rows, say, shown, started, tell, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);
const MARKUP = '<img src="x" onerror="alert(1)"><script>alert(1)</script> <a href="https://a.example">see</a>';
/** The elements of a line, without what they hold. */
const made = (row: HTMLElement | undefined): string[] => (row ? [row, ...inside(row)] : []).map(({ localName, className }) => `${localName}.${className}`);

describe('4. what would be markup', () => {
  it.each<[string, Line, Line, string]>([
    ["a message's words", say('ada', MARKUP), say('ada', 'plain'), `ada ${MARKUP}`],
    ["a message's name", say(MARKUP, 'plain'), say('ada', 'plain'), `${MARKUP} plain`],
    ["a notice's words", notice(MARKUP), notice('plain'), MARKUP],
    ["a join's name", join(MARKUP), join('ada'), `${MARKUP} joined`],
  ])('as %s shows its own characters, in the elements of any other line', async (_where, one, plain, words) => {
    await started(stage);
    turnSwitch();
    tell('stood', one, plain);
    expect(shown()[0]).toBe(words);
    expect(made(rows()[0])).toEqual(made(rows()[1]));
    expect(list().querySelectorAll('a, img, picture, svg, script, button, input, [href], [src], [tabindex]')).toHaveLength(0);
  });

  it('has each name and each run of words in an element that keeps the turning of its writing within', async () => {
    await started(stage);
    turnSwitch();
    tell('stood', say('\u202Eada', 'one'), notice('\u202Etwo'), join('\u202Ebea'));
    expect(rows().map((row) => [...row.children].map(({ localName, textContent }) => [localName, textContent]))).toEqual([
      [['bdi', '\u202Eada'], ['bdi', 'one']],
      [['bdi', '\u202Etwo']],
      [['bdi', '\u202Ebea']],
    ]);
    expect(rows()[2]?.lastChild?.textContent).toBe(' joined');
  });
});
