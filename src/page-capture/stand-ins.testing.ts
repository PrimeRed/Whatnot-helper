// What the tests of this module share: pages made from markup, and a
// copy read back as XML. It is this module's own: no other may import
// it.
import { type Copy, scrub } from '@/page-capture';

/** A page of its own, in which nothing runs. */
export const pageOf = (body: string): Document =>
  new DOMParser().parseFromString(`<!doctype html><html><head></head><body>${body}</body></html>`, 'text/html');

/** One element of a page, which has to be there. */
export function find(page: ParentNode, selector: string): Element {
  const found = page.querySelector(selector);
  if (!found) throw new Error(`the test's page has no ${selector}`);
  return found;
}

/** The copy of a page made from what its body holds. */
export const copyOf = (body: string): Copy => scrub(pageOf(body).documentElement);

/** The copy's lines within its body, with no indent. */
export function bodyOf(body: string): string[] {
  const lines = copyOf(body).lines.map((line) => line.trim());
  if (lines.includes('<body></body>')) return [];
  return lines.slice(lines.indexOf('<body>') + 1, lines.indexOf('</body>'));
}

/** The lines read back as XML. It throws where they are not well formed. */
export function readBack(copy: Copy): Document {
  const read = new DOMParser().parseFromString(copy.lines.join('\n'), 'application/xml');
  const fault = read.querySelector('parsererror');
  if (fault) throw new Error(`the copy is no XML: ${fault.textContent}`);
  return read;
}

/** An element and all under it: each by its name, in its order and at its depth. */
export const treeOf = (element: Element, depth = 0): string[] => [
  `${' '.repeat(depth)}${element.localName}`,
  ...[...element.children].flatMap((child) => treeOf(child, depth + 1)),
];

/** The labels of the table: each attribute that a made-up text goes in. */
export const LABELS = [
  'aria-label', 'aria-description', 'aria-placeholder', 'aria-roledescription',
  'aria-valuetext', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax',
  'alt', 'title', 'placeholder', 'value', 'label',
];
