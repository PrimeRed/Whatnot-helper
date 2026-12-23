// Where a show stands at a time: all that the live screen says of it.
// It is worked out from the show and the time alone.
import type { Happening, Show } from './show';

export type Line = { readonly kind: 'say'; readonly who: string; readonly text: string } | { readonly kind: 'join'; readonly who: string } | { readonly kind: 'notice'; readonly text: string };

export type Sale =
  | { readonly state: 'idle' }
  /** `bidder` is null, and `bid` the opening bid, until somebody bids. */
  | { readonly state: 'selling'; readonly item: string; readonly bid: number; readonly bidder: string | null; /** Whole seconds. */ readonly left: number }
  | { readonly state: 'sold'; readonly item: string; readonly bid: number; readonly bidder: string }
  | { readonly state: 'unsold'; readonly item: string };

export type Stand = {
  readonly title: string;
  readonly seller: string;
  readonly watching: number;
  readonly lines: readonly Line[];
  readonly sale: Sale;
  /** The items that wait, in order. */
  readonly waiting: readonly string[];
};

type Auction = { readonly item: string; readonly from: number; readonly end: number; top: { readonly who: string; readonly amount: number } | null; over: boolean };

/** How long an auction's end shows, in milliseconds. */
const shown = 5000;

/** Throws where the show cannot happen, and names the first happening that cannot. */
export function check(show: Show): void {
  standAt(show, Number.POSITIVE_INFINITY);
}

export function standAt(show: Show, now: number): Stand {
  const lines: Line[] = [];
  const waiting = [...show.lineup];
  let { watching } = show;
  let auction: Auction | null = null;
  let before = 0;

  // An auction ends before whatever else happens at that time.
  const endBy = (at: number): void => {
    if (!auction || auction.over || auction.end > at) return;
    auction.over = true;
    if (!auction.top) return;
    lines.push({ kind: 'notice', text: `${auction.top.who} won ${auction.item} for ${dollars(auction.top.amount)}` });
    waiting.splice(waiting.indexOf(auction.item), 1);
  };

  for (const [index, happening] of show.happenings.entries()) {
    const refuse = (why: string) => new Error(`This show cannot happen: happening ${String(index + 1)}, a ${happening.kind} at ${String(happening.at)}, ${why}.`);
    if (!(happening.at >= before)) throw refuse('is out of order in time');
    if (happening.at > now) break;
    before = happening.at;
    endBy(happening.at);
    switch (happening.kind) {
      case 'join':
        watching += 1;
        lines.push(happening);
        break;
      case 'say':
      case 'notice':
        lines.push(happening);
        break;
      case 'start':
        if (auction && !auction.over) throw refuse(`finds that an auction runs, of ${auction.item}`);
        if (!waiting.includes(happening.item)) throw refuse(`is of ${happening.item}, which does not wait in the line-up`);
        auction = opened(happening);
        break;
      case 'bid':
        if (!auction || auction.over) throw refuse('finds nothing on sale');
        if (happening.amount < auction.from || (auction.top && happening.amount <= auction.top.amount)) throw refuse(`is too low, at ${dollars(happening.amount)}`);
        auction.top = happening;
        break;
    }
  }
  endBy(now);
  return { title: show.title, seller: show.seller, watching, lines, sale: saleAt(auction, now), waiting };
}

function opened({ at, item, from, seconds }: Extract<Happening, { kind: 'start' }>): Auction {
  return { item, from, end: at + seconds * 1000, top: null, over: false };
}

function saleAt(auction: Auction | null, now: number): Sale {
  if (!auction || now >= auction.end + shown) return { state: 'idle' };
  const { item, from, end, top, over } = auction;
  if (!over) return { state: 'selling', item, bid: top?.amount ?? from, bidder: top?.who ?? null, left: Math.ceil((end - now) / 1000) };
  return top ? { state: 'sold', item, bid: top.amount, bidder: top.who } : { state: 'unsold', item };
}

function dollars(amount: number): string {
  return `$${String(amount)}`;
}
