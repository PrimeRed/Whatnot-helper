// A piece of the page as data, the element made from it, and the change
// of that element into what a later tree says.
import { nameFor } from './names.js';

export type Tree = { readonly name: keyof HTMLElementTagNameMap; readonly attributes: Readonly<Record<string, string>>; readonly inside: readonly (Tree | string)[] };

export function tree<Name extends Tree['name']>(name: Name, attributes: Tree['attributes'], ...inside: Tree['inside']): Tree & { readonly name: Name } {
  return { name, attributes, inside };
}

// What holds names of the page's own, which `names` makes up: one, or
// more with a space between.
const named = new Set(['class', 'id', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls']);

// What each element was given to hold. What another put into it, as the
// helper may, is not among it and is let be.
const held = new WeakMap<Element, Node[]>();

/** Makes the element. A word is put in as text, never as HTML. */
export function build<Name extends Tree['name']>({ name, attributes, inside }: Tree & { readonly name: Name }): HTMLElementTagNameMap[Name] {
  const element = document.createElement(name);
  for (const [attribute, value] of Object.entries(attributes)) put(element, attribute, value);
  const nodes = inside.map(nodeOf);
  element.append(...nodes);
  held.set(element, nodes);
  return element;
}

function nodeOf(piece: Tree | string): Node {
  return typeof piece === 'string' ? document.createTextNode(piece) : build(piece);
}

function put(element: Element, attribute: string, value: string): void {
  element.setAttribute(attribute, named.has(attribute) ? value.split(' ').map(nameFor).join(' ') : value);
}

/**
 * Changes what was built from `was` into what `is` would build, and
 * touches nothing that the two have alike. False, with nothing changed,
 * where their tops are of another name or hold other attributes: then
 * only a new element will do.
 */
export function settle(element: Element, was: Tree, is: Tree): boolean {
  if (was.name !== is.name || Object.keys(was.attributes).join() !== Object.keys(is.attributes).join()) return false;
  for (const [attribute, value] of Object.entries(is.attributes)) if (was.attributes[attribute] !== value) put(element, attribute, value);

  const old = held.get(element) ?? [];
  let top = 0;
  while (top < was.inside.length && top < is.inside.length && alike(was.inside[top], is.inside[top])) top += 1;
  let end = 0;
  while (end < was.inside.length - top && end < is.inside.length - top && alike(was.inside.at(-1 - end), is.inside.at(-1 - end))) end += 1;

  // Between what is alike at both ends, one goes for the other in turn.
  const after = old[old.length - end] ?? null;
  const going = old.slice(top, old.length - end);
  const coming = is.inside.slice(top, is.inside.length - end).map((piece, at) => {
    const node = going[at];
    const kept = node && turned(node, was.inside[top + at], piece);
    if (kept) return node;
    const made = nodeOf(piece);
    element.insertBefore(made, node ?? after);
    node?.parentNode?.removeChild(node);
    return made;
  });
  for (const node of going.slice(coming.length)) node.parentNode?.removeChild(node);
  held.set(element, [...old.slice(0, top), ...coming, ...old.slice(old.length - end)]);
  return true;
}

/** Whether a node could be changed into the piece, and was. */
function turned(node: Node, was: Tree | string | undefined, is: Tree | string): boolean {
  if (node instanceof Text && typeof is === 'string') {
    if (was !== is) node.data = is;
    return true;
  }
  return node instanceof Element && typeof was === 'object' && typeof is === 'object' && settle(node, was, is);
}

function alike(one: Tree | string | undefined, other: Tree | string | undefined): boolean {
  if (typeof one !== 'object' || typeof other !== 'object') return one === other;
  const [attributes, others] = [Object.entries(one.attributes), Object.entries(other.attributes)];
  return (
    one.name === other.name &&
    attributes.length === others.length &&
    attributes.every(([attribute, value], at) => others[at]?.[0] === attribute && others[at][1] === value) &&
    one.inside.length === other.inside.length &&
    one.inside.every((piece, at) => alike(piece, other.inside[at]))
  );
}
