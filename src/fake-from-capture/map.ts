// What a map is: how each place that the fake's show needs, each kind
// and each of its words is found in a tree. `make` takes any.
import type { El, Find } from './tree';

/** The parts and places that every page has to have. */
export const always = ['head', 'video', 'chat', 'auction', 'lineup', 'lines', 'waiting'] as const;
/** Every place, in the order in which they are looked for. */
export const places = ['head', 'video', 'chat', 'auction', 'lineup', 'title', 'seller', 'watching', 'lines', 'box', 'waiting'] as const;
/** The places that are the fake's five parts. */
export const parts = ['head', 'video', 'chat', 'auction', 'lineup'] as const;
export const kinds = ['say', 'join', 'notice', 'product', 'selling', 'sold', 'unsold', 'idle'] as const;

export type Place = (typeof places)[number];
export type Kind = (typeof kinds)[number];

/** How an example of a kind is known, and where in it each of its words stands. */
export type Shape = { fits: (example: El) => boolean; words: Readonly<Record<string, Find>> };

export type Map = {
  places: Readonly<Record<(typeof always)[number], Find> & Partial<Record<Place, Find>>>;
  /** A kind that the copies do not tell is left out, and the make lacks it. */
  kinds: Readonly<Partial<Record<Kind, Shape>>>;
  /** Whether the page shows something else where the products stand, by a tab that the seller opened. Such a copy never gives the page. */
  away?: (page: El) => boolean;
};
