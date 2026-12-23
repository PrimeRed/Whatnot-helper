// What a line on a list of items has to be. The module is made for
// any list; items.ts holds the project's.
import type { Asker, Check } from '@/router';
import type { Wire } from '@/types';

/** What an item may hold: plain data, and never nothing. */
export type Value = Exclude<Wire, null>;

/** What each item of a list holds, by its name, `<module>.<what>`. */
export type ValuesOf<V extends { [I in keyof V]: I extends `${string}.${string}` ? Value : never }> = V;

// Who of the outside reaches an item: nobody, or both askers to read
// it and those named to save it. None of it has a default.
type Reach<V> =
  | { readonly open: false }
  | { readonly open: true; readonly savedBy: readonly [] }
  | { readonly open: true; readonly savedBy: readonly [Asker, ...Asker[]]; readonly check: Check<V> };

/** One item's line. */
export type Line<V> = Reach<V> & {
  /** A whole number from 1, raised when the value's shape changes. */
  readonly version: number;
  /** What a read gives before anything was saved. */
  readonly start: V;
  /** Makes today's value of one that an older version kept, or gives nothing. */
  readonly renew?: (kept: Wire, version: number) => V | null;
};

/** A line for every item. */
export type ListOf<V> = { readonly [I in keyof V]: Line<V[I]> };

/** Any list, for code that asks nothing of what its items hold. */
export type AnyList = Readonly<Record<string, Line<Value>>>;

/** The names of a list's open items. */
export type OpenOf<List> = { [I in keyof List]: List[I] extends { open: true } ? I : never }[keyof List];

/** The names of those that someone outside may save. */
export type SavedOf<List> = { [I in keyof List]: List[I] extends { savedBy: readonly [Asker, ...Asker[]] } ? I : never }[keyof List];

/** Chrome refused, or would not close the area. */
export type Failed = { readonly kind: 'failed' };
/** Not this asker's to read or to save. */
export type Denied = { readonly kind: 'denied' };

/** An item's line, or nothing for a name that is not on the list. */
export function lineOf(list: AnyList, item: string): Line<Value> | undefined {
  return Object.hasOwn(list, item) ? list[item] : undefined;
}

/** The check of each item that someone outside may save. */
export function checksOf(list: AnyList): (readonly [item: string, check: Check<Value>])[] {
  return Object.entries(list).flatMap(([item, line]) => ('check' in line ? [[item, line.check] as const] : []));
}
