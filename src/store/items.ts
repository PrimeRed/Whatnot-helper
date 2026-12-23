// The list: all that the helper keeps on a seller's computer but the
// secrets (D3). What each part of a line says, and who may add one:
// docs/modules/store.md, "The list".
import type { ListOf, ValuesOf } from './list';

/** What each item holds. */
export type Values = ValuesOf<{
  'store.tidied': string;
}>;

/** Each item's line. One that is open is on the two kinds in `types` too. */
export const ITEMS = {
  // The helper's version that last tidied.
  'store.tidied': { version: 1, start: '', open: false },
} satisfies ListOf<Values>;
