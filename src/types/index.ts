// The words the parts use with each other, and nothing that runs.
// What each is for, and what the type check refuses:
// docs/modules/types.md.
//
// Declare what is handed to these with `type`, not `interface`: the
// type check never takes an interface as plain data.

/** Plain data: what may cross between the parts. */
export type Wire = string | number | boolean | null | readonly Wire[] | Fields;
type Fields = { readonly [field: string]: Wire };

declare const sealed: unique symbol;
/** A sealed secret (D13). An interface, so that it is no plain data. `secrets` alone makes one. */
export interface Secret {
  readonly [sealed]: never;
}

// A name written in the code, beginning with a small letter. A text
// that is only known at run time does not fit it.
type Name = Uncapitalize<string>;

/** Why something failed: a kind, and facts. No free text (D13, D15). */
export type Reason = { readonly kind: Name; readonly [fact: string]: number | boolean | Name };

/** What anything that can fail gives back. Ask `ok` first. */
export type Result<T, R extends Reason> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: R };

/** What a page reader gives out: never a piece of Whatnot's page (L1). */
export type PageEvent<Kind extends Name, Data extends Fields> = { readonly kind: Kind } & Data;

// What a line on each list has to be. A kind is `<module>.<what>`, and
// `null` stands for nothing.
type Kind = `${string}.${string}`;
type AskLine = { asks: Fields | null; answers: Wire; reasons: Reason };
type AskList<List extends { [K in keyof List]: K extends Kind ? AskLine : never }> = List;
type TellList<List extends { [K in keyof List]: K extends Kind ? Fields | null : never }> = List;

// What `screen.look` holds, as its line in `store` has it.
type ScreenLook = { readonly actions: 'left' | 'right'; readonly share: number; readonly helper: boolean };
// What `quiet-chat.look` holds, likewise.
type QuietChatLook = { readonly joins: boolean };

// The list of asks: from the page's script or one of the helper's own
// pages to the background part. The slice that builds a kind's answer
// adds its line.
type Asks = AskList<{
  'shell.hello': { asks: null; answers: null; reasons: never };
  // `item` is the name of an open item of `store`'s, and the answer is
  // what one holds. A save has a field for each item that someone
  // outside may save: its value, or `null` to leave it as it is.
  'store.read': { asks: { item: 'screen.look' | 'quiet-chat.look' }; answers: ScreenLook | QuietChatLook; reasons: { kind: 'denied' } | { kind: 'failed' } };
  'store.save': { asks: { 'screen.look': ScreenLook | null; 'quiet-chat.look': QuietChatLook | null }; answers: null; reasons: { kind: 'denied' } | { kind: 'failed' } };
}>;

// The list of tells: from the background part to the page's script.
// It is empty, which is what `object` says; the first tell writes
// `TellList<{ … }>` in its place.
type Tells = TellList<object>;

export type AskKind = keyof Asks;
export type TellKind = keyof Tells;

type Saying<K, Line> = { readonly kind: K } & (Line extends null ? unknown : Line);

/** The ask of one kind, or of any kind on the list. */
export type Ask<K extends AskKind = AskKind> = { [P in K]: Saying<P, Asks[P]['asks']> }[K];

/** The tell of one kind, or of any kind on the list. */
export type Tell<K extends TellKind = TellKind> = { [P in K]: Saying<P, Tells[P]> }[K];

/** What the module that answers a kind gives back. */
export type Answer<K extends AskKind> = Result<Asks[K]['answers'], Asks[K]['reasons']>;

// Lint refuses a plain `Ask | Tell` while one of them is empty.
type Either<A, B> = A | B;

/** Any message between the parts. */
export type Message = Either<Ask, Tell>;
