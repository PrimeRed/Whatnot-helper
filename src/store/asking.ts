// The way to an open item from the page's script and the helper's own
// pages, for any list of items: by an ask, never by the storage.
import { ask, type Refusal } from '@/router';
import type { Result } from '@/types';
import { type AnyList, checksOf, type Denied, type Failed, type ListOf } from './list';

type Answered<T> = Promise<Result<T, Failed | Denied | Refusal>>;

// `ask` takes the kinds as `types` lists them, and answers with any
// open item's value. The type check holds the two kinds to the list
// where index.ts gives out the entries.

/** Asks for one open item's value. */
export function askRead<V, I extends keyof V>(item: I): Answered<V[I]> {
  const answer: Answered<unknown> = ask<'store.read'>({ kind: 'store.read', item } as never);
  return answer as Answered<V[I]>;
}

/** Asks to save one item, and to leave the others as they are. */
export function askSave<V, I extends keyof V>(list: ListOf<V>, item: I, value: V[I]): Answered<null> {
  const nothing = Object.fromEntries(checksOf(list as AnyList).map(([name]) => [name, null]));
  return ask<'store.save'>({ kind: 'store.save', ...nothing, [item]: value } as never);
}
