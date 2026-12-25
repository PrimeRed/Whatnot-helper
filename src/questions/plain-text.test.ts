// Lines 4 and 5 of docs/modules/questions.md, as far as jsdom can tell:
// what strangers write is shown as plain text (D15), and what the list
// and a tick are to a screen reader (D18).
import { expect, it } from 'vitest';
import { inside, list, place, rows, say, shown, started, tell, ticks, useStage } from './stand-ins.testing';

const stage = useStage(document);
const MARKUP = '<img src="x" onerror="alert(1)"><script>alert(1)</script> <a href="https://a.example">see</a>?';
/** The elements of a row, without what they hold. */
const made = (row: HTMLElement | undefined): string[] => (row ? [row, ...inside(row)] : []).map(({ localName, className }) => `${localName}.${className}`);

it('4. what would be markup shows its own characters, in the elements of any other row', async () => {
  await started(stage);
  tell('stood', say(MARKUP, MARKUP), say('ada', 'gold?'));
  expect(shown()[0]).toBe(`${MARKUP} ${MARKUP}`);
  expect(made(rows()[0])).toEqual(made(rows()[1]));
  expect(list().querySelectorAll('a, img, picture, svg, script, input, [href], [src], [tabindex]')).toHaveLength(0);
  expect(ticks()).toHaveLength(2);
});

it('4. a name and the words are each in an element that keeps the turning of its writing within', async () => {
  await started(stage);
  tell('stood', say('\u202Eada', 'gold?'));
  expect([...list().querySelectorAll('bdi')].map(({ textContent }) => textContent)).toEqual(['\u202Eada', 'gold?']);
});

it('5. the list and the ticks have their names, each tick its question, and there is no log', async () => {
  await started(stage);
  tell('stood', say('ada', 'gold?'), say('bea', 'steel?'));
  expect(list().getAttribute('aria-label')).toBe('Open questions');
  expect(place().querySelectorAll('[role="log"]')).toHaveLength(0);
  const said = ticks().map((tick) => {
    const about = inside(list()).filter(({ id }) => id !== '' && id === tick.getAttribute('aria-describedby'));
    return [tick.localName, tick.type, tick.textContent, tick.getAttribute('aria-label'), about.map(({ textContent }) => textContent)];
  });
  expect(said).toEqual([
    ['button', 'button', '✓', 'Answered', ['ada gold?']],
    ['button', 'button', '✓', 'Answered', ['bea steel?']],
  ]);
});
