// A part made another way: its words in the same order, one level
// deeper, in elements that say nothing of what they are.
import { el } from './element.js';

const inLine = new Set(['a', 'b', 'em', 'i', 'label', 'span', 'strong', 'time']);
// What holds no word of its own: a picture, or a box to type in.
const wordless = new Set(['canvas', 'img', 'input', 'svg', 'textarea', 'video']);

export function plain(part: Element): HTMLElement {
  return el('div', { class: 'plain' }, again(part));
}

/** One element with all inside it, made plain at its own level. */
function again(element: Element): HTMLElement {
  const made = inLine.has(element.localName) ? el('span', { class: 'plain-words' }) : el('div', { class: 'plain' });
  for (const node of element.childNodes) {
    if (node instanceof Text) made.append(node.data);
    else if (node instanceof Element && !wordless.has(node.localName)) made.append(again(node));
  }
  return made;
}
