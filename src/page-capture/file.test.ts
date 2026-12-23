// Line 6 of docs/modules/page-capture.md: the owner can see that the
// file is clean. The time is the seller's own, whatever the zone.
import { describe, expect, it } from 'vitest';
import { type CaptureFile, type Copy, fileOf } from '@/page-capture';

const MADE = new Date(2026, 11, 22, 18, 45, 30);
const TOOK = { texts: 412, addresses: 38, scripts: 12, pictures: 31, ids: 57, others: 2114, unread: 2 };
const LINES = ['<html>', ' <p title="Text 1">', '  Text 2', ' </p>', '</html>'];

// Presentation's top, mark for mark.
const TOP = `<!--
A copy of Whatnot's seller page: its structure, and nothing real.
Made by Whatnot-helper 0.1.0 on 2026-12-22 at 18:45, in your own
browser. It was sent nowhere.

Taken out before this file was written:
- Texts, 412: every name, message, price and title. Each now reads
  Text, Number, Money or Time, and a number of its own.
- Addresses, 38: a link now leads to https://example.invalid/
- Scripts, 12.
- Pictures and videos, 31: the place of each is kept, empty.
- Ids, 57: where the page points to one, a made-up id stands.
- Other names and values of Whatnot's own code, 2114: class names,
  styles and the like.
- Not read, 2: the inside of each frame and walled-off part.
-->
`;

/** The file of a copy, which has to be clean. */
function made(copy: Copy, at = MADE): CaptureFile {
  const file = fileOf(copy, at, '0.1.0');
  if (!file.ok) throw new Error(`the file is ${file.reason.kind}`);
  return file.value;
}

describe('6. the owner can see the file is clean', () => {
  it('is named by the day and the time of the press, to the second', () => {
    expect(made({ lines: LINES, took: TOOK }).name).toBe('whatnot-page-2026-12-22-184530.txt');
  });

  it('writes each part of the day and the time in two digits', () => {
    const { name, text } = made({ lines: LINES, took: TOOK }, new Date(2027, 0, 2, 3, 4, 5));
    expect(name).toBe('whatnot-page-2027-01-02-030405.txt');
    expect(text).toContain('on 2027-01-02 at 03:04, in your own');
  });

  it("begins with Presentation's top, then has the copy's lines, and ends with a new line", () => {
    expect(made({ lines: LINES, took: TOOK }).text).toBe(`${TOP}${LINES.join('\n')}\n`);
  });

  it('says `Not read` only where something was not', () => {
    const { text } = made({ lines: LINES, took: { ...TOOK, unread: 0 } });
    expect(text).toBe(`${TOP.replace(/- Not read.*\n/, '')}${LINES.join('\n')}\n`);
  });

  it.each([
    ['a script', '<script>'],
    ['an address other than the made-up one', '<a href="https://real.example/">'],
    ['what looks like an email address', 'rolf@zenith.example'],
    ['a run of 40 letters and digits', 'a1'.repeat(20)],
    ['`sk-` with 16 more', `sk-${'a'.repeat(16)}`],
  ])('is `unclean` where the lines hold %s', (_what, line) => {
    expect(fileOf({ lines: [...LINES, line], took: TOOK }, MADE, '0.1.0')).toEqual({ ok: false, reason: { kind: 'unclean' } });
  });
});
