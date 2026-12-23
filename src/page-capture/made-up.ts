// The kind of a text, which is all that a copy says of it.
type Kind = 'Time' | 'Money' | 'Number' | 'Text';

// Digits and the marks between them, with a sign before and one of
// `%`, `K`, `M` and `+` after.
const NUMBER = String.raw`[-+−]?\s?\d(?:[\d.,'’\s]*\d)?\s?[%KM+]?`;

const KINDS: readonly (readonly [Kind, RegExp])[] = [
  ['Time', /^\d+(?::\d+)+$/],
  ['Money', new RegExp(String.raw`^(?:[-+−]?\p{Sc}\s?${NUMBER}|${NUMBER}\s?\p{Sc})$`, 'u')],
  ['Number', new RegExp(`^${NUMBER}$`, 'u')],
];

/** The first kind that a text fits, white space at its ends aside. */
export function kindOf(text: string): Kind {
  const bare = text.trim();
  return KINDS.find(([, form]) => form.test(bare))?.[0] ?? 'Text';
}
