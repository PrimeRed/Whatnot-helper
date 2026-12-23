// The door of the background part, and the one way to it (L23). Who
// may ask, what is refused and why: docs/modules/router.md.
import type { Answer, Ask, AskKind } from '@/types';
import { type Close, openDoor } from './door';
import type { AskedOf, EntryOf, TableOf } from './list';
import { askDoor } from './way';

export { amount, type Check, flag, list, name, oneOf, orNothing, record, whole, words } from './checks';
export type { Close } from './door';
export type { Asker, Refusal } from './list';

// The list in `types`, as the door takes one.
type Listed = { readonly [K in AskKind]: { readonly ask: Ask<K>; readonly answer: Answer<K> } };

/** What the module that answers a kind gives the door. */
export type Entry<K extends AskKind> = EntryOf<Listed[K]>;

/** An entry for every kind on the list. */
export type Table = TableOf<Listed>;

/** What an asker gets: the kind's own answer, or one of the door's reasons. */
export type Asked<K extends AskKind> = AskedOf<Listed[K]>;

/**
 * Opens the door, in the place of one that stands. It is for the
 * background part's first turn (L2). Gives back what closes it.
 */
export function open(table: Table, sellerPage: (address: URL) => boolean): Close {
  return openDoor<Listed>(table, sellerPage);
}

/** Sends one ask, once. Its promise never fails. */
export function ask<K extends AskKind>(ask: Ask<K> & { readonly kind: K }): Promise<Asked<K>> {
  return askDoor<Listed, K>(ask);
}
