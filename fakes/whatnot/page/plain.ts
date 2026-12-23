// A part made another way: its words in the same order, one level
// deeper, in elements that say nothing of what they are.
import { tree, type Tree } from './tree.js';

const inLine = new Set<string>(['a', 'b', 'em', 'i', 'label', 'span', 'strong', 'time']);
// What holds no word of its own: a picture, or a box to type in.
const wordless = new Set<string>(['canvas', 'img', 'input', 'svg', 'textarea', 'video']);

export function plain(part: Tree): Tree {
  return { ...tree('div', { class: 'plain' }, again(part)), key: 'plain' };
}

/** One element with all inside it, made plain at its own level. */
function again({ name, inside }: Tree): Tree {
  const kept = inside.filter((piece) => typeof piece === 'string' || !wordless.has(piece.name)).map((piece) => (typeof piece === 'string' ? piece : again(piece)));
  return inLine.has(name) ? tree('span', { class: 'plain-words' }, ...kept) : tree('div', { class: 'plain' }, ...kept);
}
