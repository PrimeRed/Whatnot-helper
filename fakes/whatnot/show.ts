// A show, as data. Every name in it is made up: no real person, shop
// or brand.

/** What happens in a show, `at` milliseconds from its start. */
export type Happening = { readonly at: number } & (
  | { readonly kind: 'say'; readonly who: string; readonly text: string; /** A note for a test, shown nowhere. */ readonly asks?: boolean }
  | { readonly kind: 'join'; readonly who: string }
  | { readonly kind: 'notice'; readonly text: string }
  /** An auction begins, from an opening bid in whole dollars. */
  | { readonly kind: 'start'; readonly item: string; readonly from: number; readonly seconds: number }
  | { readonly kind: 'bid'; readonly who: string; readonly amount: number }
);

export type Show = {
  readonly title: string;
  readonly seller: string;
  /** How many are watching before anything happens. */
  readonly watching: number;
  readonly lineup: readonly string[];
  /** In order of time. Two at one time happen in the list's order. */
  readonly happenings: readonly Happening[];
};

/** The ten who join at one same time. */
const crowd = ['saltmarsh_ivy', 'copperkettle9', 'juniper_vale', 'old_harbour_dan', 'mossy_gate', 'late_tram_home', 'quarry_lane', 'pinecone_pete', 'velvet_otter', 'northlight_amy'];

/**
 * The show that plays where a test gives none. Three messages ask, and
 * no other holds a question mark or begins as a question does. No name
 * or message is part of a word that a saved copy holds by itself, as
 * `hi` is of `hidden`.
 */
export const standard: Show = {
  title: 'Friday bench: three from the drawer',
  seller: 'made_up_bench',
  watching: 41,
  lineup: ['Fennholt Field 38', 'Orrisdale Diver 40', 'Quillmere Moonphase 36'],
  happenings: [
    { at: 0, kind: 'say', who: 'tidewater_lee', text: 'good evening from the north coast' },
    { at: 0, kind: 'join', who: 'brass_lantern' },
    { at: 0, kind: 'notice', text: 'Parcels from one evening travel together' },
    { at: 4_000, kind: 'join', who: 'osier_finch' },
    { at: 6_000, kind: 'say', who: 'brass_lantern', text: 'made it in time for once' },
    { at: 9_000, kind: 'join', who: 'granite_moth' },
    { at: 12_000, kind: 'say', who: 'granite_moth', text: 'does the first one keep good time?', asks: true },
    { at: 15_000, kind: 'join', who: 'paperboat_sol' },
    { at: 17_000, kind: 'say', who: 'paperboat_sol', text: 'joined' },
    { at: 20_000, kind: 'start', item: 'Fennholt Field 38', from: 1, seconds: 30 },
    { at: 22_000, kind: 'say', who: 'osier_finch', text: 'that dial is lovely' },
    { at: 24_000, kind: 'bid', who: 'brass_lantern', amount: 4 },
    { at: 27_000, kind: 'join', who: 'thistle_and_co' },
    { at: 30_000, kind: 'say', who: 'tidewater_lee', text: 'is the strap original? the buckle looks new', asks: true },
    { at: 33_000, kind: 'bid', who: 'osier_finch', amount: 10 },
    ...crowd.map((who) => ({ at: 36_000, kind: 'join', who }) as const),
    { at: 41_000, kind: 'say', who: 'velvet_otter', text: '<img src="x" onerror="window.ranFromChat = true"><script>window.ranFromChat = true</script> nice piece' },
    { at: 44_500, kind: 'bid', who: 'brass_lantern', amount: 17 },
    { at: 48_000, kind: 'say', who: 'granite_moth', text: 'going, going' },
    { at: 52_000, kind: 'say', who: 'osier_finch', text: 'well won, enjoy it' },
    { at: 58_000, kind: 'join', who: 'slow_river_kit' },
    { at: 62_000, kind: 'notice', text: 'The next one comes up shortly' },
    { at: 66_000, kind: 'say', who: 'paperboat_sol', text: 'how thick is the case on the diver', asks: true },
    { at: 70_000, kind: 'start', item: 'Orrisdale Diver 40', from: 25, seconds: 15 },
    { at: 74_000, kind: 'join', who: 'amber_wharf' },
    { at: 78_000, kind: 'say', who: 'tidewater_lee', text: 'sitting this one out' },
    { at: 88_000, kind: 'say', who: 'brass_lantern', text: 'saving up for the moonphase' },
    { at: 95_000, kind: 'join', who: 'hollow_oak_ben' },
    { at: 101_000, kind: 'join', who: 'fogbell_mara' },
    { at: 108_000, kind: 'say', who: 'velvet_otter', text: 'thanks for the show, great pieces tonight' },
    { at: 114_000, kind: 'join', who: 'lastlight_jo' },
    { at: 120_000, kind: 'say', who: 'granite_moth', text: 'good night all, see you on Friday' },
  ],
};
