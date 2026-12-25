// Whether a message asks something, told by fixed rules from its words
// alone (D4): docs/modules/questions.md, "Which line asks".

const listed = (words: string): string[] => words.split(' ');
/** The words, those with an apostrophe also as they are typed without it. */
const known = (words: readonly string[]): ReadonlySet<string> => new Set(words.flatMap((word) => [word, word.replace("'", '')]));

const ASKING = known(listed("who whose what when where why which how any anyone anybody who's what's when's where's how's"));
const HELPING = known(
  listed("is are was were do does did can could will would should has have isn't aren't wasn't weren't don't doesn't didn't can't couldn't won't wouldn't shouldn't hasn't haven't"),
);
const SUBJECT = known(listed('i you u we he she it they this that these those there the your ur my any anyone anybody someone'));

const LETTER = /[\p{L}\p{N}]/u;
const MARK = /\?(?![\p{L}\p{N}])/u;
const SIGNS_AT_THE_ENDS = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/** The words of a part, without what is only signs. */
function wordsOf(part: string): string[] {
  return part
    .split(/\s+/)
    .map((word) => word.replace(SIGNS_AT_THE_ENDS, '').replaceAll('\u2019', "'").toLowerCase())
    .filter((word) => word !== '');
}

function beginsAsQuestion(part: string): boolean {
  const [first = '', second = ''] = wordsOf(part);
  return ASKING.has(first) || (HELPING.has(first) && SUBJECT.has(second));
}

export function asks(text: string): boolean {
  const from = text.search(LETTER);
  if (from < 0) return false;
  return MARK.test(text.slice(from)) || text.split(/[.!?,]/).some(beginsAsQuestion);
}
