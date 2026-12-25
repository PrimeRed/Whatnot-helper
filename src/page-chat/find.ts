// Where the chat's lines stand in Whatnot's page, by what the owner's
// saved copies keep of it (L1): a section with a heading of its own,
// and in it the one box that scrolls, two elements deep.

const LINES = 'section > h2 + section > div > div > div[tabindex="0"]:not([role]) > div > div';

/** Every element that could be the one whose children are the lines. */
export const find = (page: Document): { lines: Iterable<Element> } => ({ lines: page.querySelectorAll(LINES) });
