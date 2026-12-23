// What becomes of an element in a copy.
import { LEFT_OUT, PICTURES } from './lists';
import type { ReadElement } from './read';

/** `whole`: with its inside. `alone`: a picture, with nothing inside. `out`: not there, nor its inside. */
export type Fate = 'whole' | 'alone' | 'out';

/** The fate of an element whose parent's is given. The root has none above it. */
export function fateOf({ name, html }: ReadElement, above: Fate = 'whole'): Fate {
  if (above !== 'whole' || LEFT_OUT.has(name)) return 'out';
  return !html || PICTURES.has(name) ? 'alone' : 'whole';
}
