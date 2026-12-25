// Line 7 of docs/modules/quiet-chat.md: which lines go where more are
// held than may be, by the numbers that the list uses.
import { describe, expect, it } from 'vitest';
import { cut, type Held } from './held';

let last = 0;
/** Lines by their kinds: `m` a message, `n` a notice, `j` a join. */
const lines = (kinds: string): Held[] => kinds.split('').map((kind) => {
  last += 1;
  if (kind === 'j') return { line: { n: last, kind: 'join', who: 'ada' } };
  return { line: kind === 'n' ? { n: last, kind: 'notice', text: 'one' } : { n: last, kind: 'say', who: 'ada', text: 'one' } };
});

describe('7. what goes as more come', () => {
  it.each([
    ['nothing, where neither is over', 'jmnj', 2, 'jmnj', ''],
    ['the oldest messages and notices together', 'mnmnm', 3, 'mnm', 'mn'],
    ['the joins before the oldest message that stays', 'jmjmjm', 2, 'mjm', 'jmj'],
    ['the oldest joins, and no message for them', 'mjjjmj', 2, 'mjmj', 'jj'],
    ['the oldest of both', 'jjmjjmjmjj', 2, 'mmjj', 'jjmjjj'],
  ])('is %s', (_what, kinds, most, stay, go) => {
    const all = lines(kinds);
    const { kept, gone } = cut(all, most);
    const short = (some: Held[]) => some.map(({ line }) => ({ say: 'm', notice: 'n', join: 'j' })[line.kind]).join('');
    expect([short(kept), short(gone)]).toEqual([stay, go]);
    // Each is one of those given, in their order.
    expect(all.filter((one) => kept.includes(one))).toEqual(kept);
    expect(kept.length + gone.length).toBe(all.length);
  });

  it.each([1000, 5000])('is all but the newest %i of each', (most) => {
    const all = [...lines('m'.repeat(most + 7)), ...lines('j'.repeat(most + 5))];
    expect(cut(all, most).kept).toEqual([...all.slice(7, 7 + most), ...all.slice(-most)]);
  });
});
