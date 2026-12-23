// Which made-up id stands for which of the page's, so that a pointer
// in the copy finds the copy of what it found on the page.
import { type Fate, fateOf } from './fate';
import { POINTS_TO_ONE, POINTS_TO_SOME } from './lists';
import type { Attribute, ReadElement } from './read';

export type Pointers = {
  /** The made-up id of an element that something in the copy points to. */
  idOf(element: ReadElement): string | undefined;
  /** The made-up ids of what a pointer finds in the copy. */
  follow(element: ReadElement, pointer: Attribute): string | undefined;
};

export function pointersOf(root: ReadElement): Pointers {
  // By each id, the first element that has it: the page finds no other.
  const first = new Map<string, { element: ReadElement; fate: Fate }>();
  const wanted = new Set<string>();
  const look = (element: ReadElement, above?: Fate): void => {
    const fate = fateOf(element, above);
    for (const attribute of element.attributes) {
      if (attribute.own && attribute.name === 'id' && !first.has(attribute.value)) first.set(attribute.value, { element, fate });
      if (fate !== 'out') for (const id of idsIn(element, attribute)) wanted.add(id);
    }
    for (const part of element.inside) if (part.kind === 'element') look(part, fate);
  };
  look(root);

  const byElement = new Map<ReadElement, string>();
  const byId = new Map<string, string>();
  for (const [id, { element, fate }] of first) {
    if (fate === 'out' || !wanted.has(id)) continue;
    const madeUp = `id-${String(byId.size + 1)}`;
    byElement.set(element, madeUp);
    byId.set(id, madeUp);
  }
  return {
    idOf: (element) => byElement.get(element),
    follow: (element, pointer) => {
      const found = idsIn(element, pointer).flatMap((id) => byId.get(id) ?? []);
      return found.length > 0 ? found.join(' ') : undefined;
    },
  };
}

/** The page's ids that an attribute names. None, where it is no pointer. */
function idsIn(element: ReadElement, { name, value, own }: Attribute): string[] {
  if (!own) return [];
  // An `output` may be `for` several fields.
  const some = POINTS_TO_SOME.has(name) || (name === 'for' && element.name === 'output');
  if (some) return value.split(/\s+/).filter((id) => id !== '');
  return POINTS_TO_ONE.has(name) && value !== '' ? [value] : [];
}
