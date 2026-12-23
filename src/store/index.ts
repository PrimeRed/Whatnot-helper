// What the helper keeps on a seller's computer, and the one way to it.
// Who may read and save what, and why: docs/modules/store.md.
import type { Entry, Refusal } from '@/router';
import type { Result } from '@/types';
import { entriesOf } from './answers';
import * as asking from './asking';
import { ITEMS, type Values } from './items';
import { readFrom, saveTo, shutOn } from './keep';
import type { Denied, Failed, OpenOf, SavedOf } from './list';

export type { Denied, Failed } from './list';

/** The names on the list. */
export type Item = keyof Values;
/** Those that the outside may read. */
export type OpenItem = OpenOf<typeof ITEMS>;
/** Those that someone outside may save. */
export type SavedOutside = SavedOf<typeof ITEMS>;
/** What an item holds. */
export type Kept<I extends Item> = Values[I];

/** Closes the storage to the page's script, then tidies. For the background part's first turn. */
export function shut(): Promise<Result<null, Failed>> {
  return shutOn(ITEMS);
}

/** Gives an item's value. For the background part. */
export function read<I extends Item>(item: I): Promise<Result<Kept<I>, Failed>> {
  return readFrom<Values, I>(ITEMS, item);
}

/** Keeps an item's value, in the place of what was there. For the background part. */
export function save<I extends Item>(item: I, value: Kept<I>): Promise<Result<null, Failed>> {
  return saveTo<Values, I>(ITEMS, item, value);
}

/** What the door is given. That it fits holds the list to the two kinds in `types`. */
// The mark lets the build leave it out where nobody uses it, and the
// code that opens the storage with it: the page's script gets neither (D13).
export const entries: { readonly 'store.read': Entry<'store.read'>; readonly 'store.save': Entry<'store.save'> } =
  /* @__PURE__ */ entriesOf<Values, typeof ITEMS>(ITEMS);

/** Asks for an open item's value, from the page's script or an own page. */
export function askRead<I extends OpenItem>(item: I): Promise<Result<Kept<I>, Failed | Denied | Refusal>> {
  return asking.askRead<Values, I>(item);
}

/** Asks to save an item, from the page's script or an own page. */
export function askSave<I extends SavedOutside>(item: I, value: Kept<I>): Promise<Result<null, Failed | Denied | Refusal>> {
  return asking.askSave<Values, I>(ITEMS, item, value);
}
