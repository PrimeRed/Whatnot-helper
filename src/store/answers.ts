// What the door is given for the two kinds, for any list of items.
import { type Asker, type Check, oneOf, orNothing, record } from '@/router';
import type { Result } from '@/types';
import { readFrom, saveAll } from './keep';
import { type AnyList, checksOf, type Denied, type Failed, lineOf, type ListOf, type OpenOf, type SavedOf, type Value } from './list';

type Answering<Asks extends { readonly kind: string }, Gives> = {
  readonly from: readonly Asker[];
  readonly asks: Check<Omit<Asks, 'kind'>>;
  readonly answer: (ask: Asks, from: Asker) => Promise<Result<Gives, Failed | Denied>>;
};

const DENIED = { ok: false, reason: { kind: 'denied' } } as const;

/** The entries for a list and what its items hold. */
export function entriesOf<V, List extends ListOf<V>>(list: List): {
  readonly 'store.read': Answering<{ readonly kind: 'store.read'; readonly item: OpenOf<List> & keyof V }, V[OpenOf<List> & keyof V]>;
  readonly 'store.save': Answering<{ readonly kind: 'store.save' } & { readonly [I in SavedOf<List> & keyof V]: V[I] | null }, null>;
} {
  type Open = OpenOf<List> & keyof V & string;
  const any = list as AnyList;
  const open = Object.keys(any).filter((item) => any[item]?.open) as Open[];
  const fields = Object.fromEntries(checksOf(any).map(([item, check]) => [item, orNothing(check)]));
  return {
    'store.read': {
      from: ['page', 'own'],
      asks: record({ item: oneOf(...open) }),
      answer: async ({ item }) => (lineOf(any, item as Open)?.open ? readFrom<V, Open>(list, item as Open) : DENIED),
    },
    'store.save': {
      from: ['page', 'own'],
      asks: record(fields) as Check<never>,
      answer: async (asked, from) => {
        const came = Object.entries(asked as Readonly<Record<string, Value | null>>)
          .filter((one): one is [string, Value] => one[0] !== 'kind' && one[1] !== null);
        const may = came.every(([item]) => {
          const line = lineOf(any, item);
          return line?.open === true && line.savedBy.some((one) => one === from);
        });
        if (!may) return DENIED;
        return came.length > 0 ? saveAll(any, Object.fromEntries(came)) : { ok: true, value: null };
      },
    },
  };
}
