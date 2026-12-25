// Every word of the module's own, as the owner settled them:
// docs/modules/quiet-chat.md, Presentation.

const counted = new Intl.NumberFormat('en-US');

export const SHOW_JOINS = 'Show joins';
export const LIST = 'Chat messages';
export const EMPTY = 'No messages yet.';
export const CHAT_OFF = "The chat is off. Nothing new shows here until the helper finds Whatnot's chat again.";
export const NOT_KEPT = 'Not kept: the helper could not save this choice. It holds until this page is loaded again.';
export const JOINED = 'joined';

export const hiddenJoins = (count: number): string => `${counted.format(count)} hidden`;
export const newLines = (count: number): string => (count === 0 ? 'Jump to newest' : `${counted.format(count)} new`);
