// A show, as data. Every name in it is made up: no real person, shop
// or brand.

/** What happens in a show, `at` milliseconds from its start. */
export type Happening = { readonly at: number } & (
  | { readonly kind: 'say'; readonly who: string; readonly text: string; /** A note for a test, shown nowhere. */ readonly asks?: boolean }
  | { readonly kind: 'join'; readonly who: string }
  | { readonly kind: 'notice'; readonly text: string }
);

export type Show = {
  readonly title: string;
  readonly seller: string;
  /** How many are watching before anything happens. */
  readonly watching: number;
  readonly lineup: readonly string[];
  readonly happenings: readonly Happening[];
};

/** The show that plays where a test gives none. */
export const standard: Show = {
  title: 'Friday bench: three from the drawer',
  seller: 'made_up_bench',
  watching: 41,
  lineup: ['Fennholt Field 38', 'Orrisdale Diver 40', 'Quillmere Moonphase 36'],
  happenings: [
    { at: 0, kind: 'say', who: 'tidewater_lee', text: 'good evening from the north coast' },
    { at: 0, kind: 'join', who: 'brass_lantern' },
    { at: 0, kind: 'notice', text: 'Parcels from one evening travel together' },
  ],
};
