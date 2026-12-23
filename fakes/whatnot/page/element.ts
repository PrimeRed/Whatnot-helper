// Makes an element. A word given to it is put in as text, never as HTML.
import { nameFor } from './names.js';

// What holds names of the page's own, which `names` makes up: one, or
// more with a space between.
const named = new Set(['class', 'id', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls']);

export function el<Name extends keyof HTMLElementTagNameMap>(name: Name, attributes: Readonly<Record<string, string>>, ...inside: (Node | string)[]): HTMLElementTagNameMap[Name] {
  const element = document.createElement(name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, named.has(attribute) ? value.split(' ').map(nameFor).join(' ') : value);
  element.append(...inside);
  return element;
}
