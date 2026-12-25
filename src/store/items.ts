// The list: all that the helper keeps on a seller's computer but the
// secrets (D3). What each part of a line says, and who may add one:
// docs/modules/store.md, "The list".
import { amount, flag, oneOf, record } from '@/router';
import type { ListOf, ValuesOf } from './list';

/** What each item holds. */
export type Values = ValuesOf<{
  'store.tidied': string;
  'screen.look': { readonly actions: 'left' | 'right'; readonly share: number; readonly helper: boolean };
  'quiet-chat.look': { readonly joins: boolean };
}>;

/** Each item's line. One that is open is on the two kinds in `types` too. */
export const ITEMS = {
  // The helper's version that last tidied.
  'store.tidied': { version: 1, start: '', open: false },
  // The side the actions sit on, their share of what the video leaves,
  // and whether the helper's screen showed last (docs/modules/screen.md).
  'screen.look': {
    version: 1,
    start: { actions: 'left', share: 0.5, helper: true },
    open: true,
    savedBy: ['page', 'own'],
    check: record({ actions: oneOf('left', 'right'), share: amount(0, 1), helper: flag }),
  },
  // Whether the chat shows the joins (docs/modules/quiet-chat.md).
  'quiet-chat.look': {
    version: 1,
    start: { joins: false },
    open: true,
    savedBy: ['page'],
    check: record({ joins: flag }),
  },
} satisfies ListOf<Values>;
