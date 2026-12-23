// The parts of the helper that find a place in Whatnot's page, and the
// one line that says which of them are off. The words are the owner's:
// docs/modules/page-health.md, Presentation.

export type Part = 'video' | 'chat' | 'lineup' | 'auction' | 'run' | 'post' | 'givvy';

const NAMES: Readonly<Record<Part, string>> = {
  video: 'the video',
  chat: 'the chat',
  lineup: 'the line-up',
  auction: 'the auction',
  run: 'starting an auction',
  post: 'posting in the chat',
  givvy: 'starting a givvy',
};

/** Every part, in the order in which the line names them. */
export const PARTS = Object.keys(NAMES) as readonly Part[];

/** The line for the parts that are off. Empty where none is. */
export function lineFor(off: readonly Part[]): string {
  if (off.length === 0) return '';
  const names = off.map((part) => NAMES[part]).join(', ');
  const them = off.length === 1 ? 'it' : 'them';
  return `Off: ${names}. The helper cannot find what it needs for ${them} on Whatnot's page. Use Whatnot's own screen for ${them}.`;
}
