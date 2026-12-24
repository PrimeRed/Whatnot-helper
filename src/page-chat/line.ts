// One line of the chat: its kind, told by how Whatnot makes it, and its
// words. They are a stranger's, and stay plain text (D15).

/** A line, with its own number for as long as it stands in the page. */
export type Line = { readonly n: number } & (
  | { readonly kind: 'say'; readonly who: string; readonly text: string }
  | { readonly kind: 'join'; readonly who: string }
  | { readonly kind: 'notice'; readonly text: string }
);

// All that a join says, as the owner gave it word for word. Whatnot
// makes a join as it makes a message, so these words alone tell one.
const JOINS: ReadonlySet<string> = new Set(['joined 👋']);

const folded = (words: string): string => words.replace(/\s+/g, ' ').trim();
/** What stands directly in an element: its elements by name, and any words beside them. */
const names = (element: Element): string =>
  Array.from(element.childNodes, (node) => (node instanceof Element ? node.localName : node instanceof Text && folded(node.data) !== '' ? 'text' : ''))
    .filter((name) => name !== '')
    .join(' ');
const only = (element: Element | null, name: string): Element | null => (element !== null && names(element) === name ? element.firstElementChild : null);

/**
 * Where a message has its name and its words, or nothing for a line
 * made in any other way. The viewer's picture, the badges after the name
 * and what stands inside the words count for nothing.
 */
function message(line: Element): { who: Element; text: Element } | undefined {
  const both = only(only(line, 'div'), 'div');
  if (both === null || names(both) !== 'button div') return undefined;
  const said = both.children[1];
  if (said === undefined || names(said) !== 'div span') return undefined;
  const who = said.querySelector(':scope > div > button:first-child > strong:only-child');
  const text = said.children[1];
  return who === null || text === undefined ? undefined : { who, text };
}

/** All the words in a line, those of two elements never run together. */
function allWords(line: Element): string {
  const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  let words = '';
  let before: Node | null = null;
  for (let text = texts.nextNode(); text !== null; text = texts.nextNode()) {
    words += `${before === null || before === text.previousSibling ? '' : ' '}${text.nodeValue ?? ''}`;
    before = text;
  }
  return folded(words);
}

export function lineOf(line: Element, n: number): Line {
  const found = message(line);
  if (found === undefined) return { n, kind: 'notice', text: allWords(line) };
  const who = folded(found.who.textContent);
  const text = folded(found.text.textContent);
  return JOINS.has(text) ? { n, kind: 'join', who } : { n, kind: 'say', who, text };
}
