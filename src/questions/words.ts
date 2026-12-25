// Every word of the module's own, as the owner settled them:
// docs/modules/questions.md, Presentation.

export const HEAD = 'Questions';
export const UNDO = 'Undo';
export const TICK = '✓';
export const ANSWERED = 'Answered';
export const LIST = 'Open questions';
export const EMPTY = 'No open questions.';
export const CHAT_OFF = "The chat is off. No new question shows here until the helper finds Whatnot's chat again.";

export const openCount = (count: number): string => `${String(count)} open`;
