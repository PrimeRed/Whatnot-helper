// The shapes that every list of kinds shares. The door and the way to
// it are made for any list; index.ts ties them to the one in `types`.
import type { Reason, Result, Wire } from '@/types';
import type { Check } from './checks';

/** One kind on a list: its ask, the kind and its fields in one, and its answer. */
export type Line = { readonly ask: { readonly kind: string }; readonly answer: Result<Wire, Reason> };
export type Lines = Readonly<Record<string, Line>>;

/** Who may ask: the page's script, or one of the helper's own pages. */
export type Asker = 'page' | 'own';

/** What the module that answers a kind gives the door. */
export type EntryOf<L extends Line> = {
  readonly from: readonly Asker[];
  readonly asks: Check<Omit<L['ask'], 'kind'>>;
  readonly answer: (ask: L['ask'], from: Asker) => Promise<L['answer']>;
};

/** An entry for every kind on a list. */
export type TableOf<List extends Lines> = { readonly [K in keyof List]: EntryOf<List[K]> };

/** The door's own reasons. */
export type Refusal =
  | { readonly kind: 'refused'; readonly why: 'sender' | 'kind' | 'shape' }
  | { readonly kind: 'unanswered' };
export type Refused = { readonly ok: false; readonly reason: Refusal };

/** What an asker gets: the kind's own answer, or one of the door's reasons. */
export type AskedOf<L extends Line> = L['answer'] | Refused;

export const UNANSWERED: Refused = { ok: false, reason: { kind: 'unanswered' } };
