// The file of a copy: its name, and the top that tells the owner what
// was taken out before it was written. Its words are the owner's:
// docs/modules/page-capture.md, Presentation.
import type { Result } from '@/types';
import { isClean } from './clean';
import type { Copy, Took } from './scrub';

export type CaptureFile = { name: string; text: string };

/** Makes the file of a copy, by the seller's own clock. `unclean` where the project's check would refuse it. */
export function fileOf({ lines, took }: Copy, made: Date, version: string): Result<CaptureFile, { kind: 'unclean' }> {
  const day = [String(made.getFullYear()), two(made.getMonth() + 1), two(made.getDate())].join('-');
  const [hours, minutes, seconds] = [two(made.getHours()), two(made.getMinutes()), two(made.getSeconds())];
  const text = [...topOf(took, `${day} at ${hours}:${minutes}`, version), ...lines, ''].join('\n');
  if (!isClean(text)) return { ok: false, reason: { kind: 'unclean' } };
  return { ok: true, value: { name: `whatnot-page-${day}-${hours}${minutes}${seconds}.txt`, text } };
}

const two = (part: number): string => String(part).padStart(2, '0');

function topOf(took: Took, when: string, version: string): string[] {
  const count = (kind: keyof Took) => String(took[kind]);
  return [
    '<!--',
    "A copy of Whatnot's seller page: its structure, and nothing real.",
    `Made by Whatnot-helper ${version} on ${when}, in your own`,
    'browser. It was sent nowhere.',
    '',
    'Taken out before this file was written:',
    `- Texts, ${count('texts')}: every name, message, price and title. Each now reads`,
    '  Text, Number, Money or Time, and a number of its own.',
    `- Addresses, ${count('addresses')}: a link now leads to https://example.invalid/`,
    `- Scripts, ${count('scripts')}.`,
    `- Pictures and videos, ${count('pictures')}: the place of each is kept, empty.`,
    `- Ids, ${count('ids')}: where the page points to one, a made-up id stands.`,
    `- Other names and values of Whatnot's own code, ${count('others')}: class names,`,
    '  styles and the like.',
    ...(took.unread === 0 ? [] : [`- Not read, ${count('unread')}: the inside of each frame and walled-off part.`]),
    '-->',
  ];
}
