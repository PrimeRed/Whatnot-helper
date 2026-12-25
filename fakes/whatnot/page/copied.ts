// The live screen drawn from a make: the page of a saved copy, with the
// show's words in it. All that the show has no word for stays as the
// copy has it.
import type { Part } from '../changes';
import type { Told } from '../files';
import type { El, Kind, Make, Piece } from '../make';
import type { Line, Sale } from '../stand';
import { asItIs, pointers } from './names.js';
import { auction, dollars, JOINED, line, product } from './parts.js';
import { playedIn } from './picture.js';
import { plain } from './plain.js';
import type { Tree } from './tree.js';

type Words = Readonly<Record<string, string>>;
/** What stands in an element's place, found by its way from the top: itself, another, or null for nothing. */
type Change = (made: Tree, way: string) => Tree | null;

export function copied({ page, pieces }: Make, { stand, changes }: Told): Tree {
  const drawn = (kind: Kind, words: Words, byHand: () => Tree): Tree => {
    const piece = pieces[kind];
    return piece ? filled(piece, words) : marked(byHand());
  };
  const lines = stand.lines.map((said) => drawn(said.kind, wordsOfLine(said), () => line(said)));
  const waiting = stand.waiting.map((item) => drawn('product', { item }, () => product(item)));

  const is = (place: Part | 'lines' | 'waiting', way: string) => page.spots[place]?.way.join() === way;
  return filled(page, { title: stand.title, seller: stand.seller, watching: String(stand.watching) }, (made, way) => {
    let now = made;
    if (is('lines', way)) now = { ...now, inside: [...now.inside, ...lines] };
    if (is('waiting', way)) now = { ...now, inside: [...now.inside, ...waiting] };
    if (is('video', way)) now = playedIn(now);
    if (is('auction', way)) now = drawn(stand.sale.state, wordsOfSale(stand.sale), () => auction(stand.sale));
    for (const part of parts) {
      if (!is(part, way) || !changes.parts[part]) continue;
      if (changes.parts[part] === 'removed') return null;
      now = plain(now);
    }
    return now;
  });
}

const parts: readonly Part[] = ['head', 'video', 'chat', 'auction', 'lineup'];

/** A guess still, and no copy's: a reader is not to be built on it. */
const marked = (made: Tree): Tree => ({ ...made, attributes: { ...made.attributes, 'data-by-hand': '' } });

function wordsOfLine(said: Line): Words {
  switch (said.kind) {
    case 'say':
      return { who: said.who, text: said.text };
    case 'join':
      return { who: said.who, word: JOINED };
    case 'notice':
      return { text: said.text };
  }
}

/** Every word of an auction, with those that it lacks in this state empty. */
function wordsOfSale(sale: Sale): Words {
  const none = { item: '', bid: '', bidder: '', left: '' };
  switch (sale.state) {
    case 'idle':
      return none;
    case 'selling':
      return { item: sale.item, bid: dollars(sale.bid), bidder: sale.bidder ?? '', left: String(sale.left) };
    case 'sold':
      return { ...none, item: sale.item, bid: dollars(sale.bid), bidder: sale.bidder };
    case 'unsold':
      return { ...none, item: sale.item };
  }
}

/** A piece with each word at its spot. What is inside its top may be changed on the way, from the inside out. */
function filled({ tree, spots }: Piece, words: Words, change: Change = (made) => made): Tree {
  const texts = new Map<string, string>();
  const labels = new Map<string, Record<string, string>>();
  for (const [name, word] of Object.entries(words)) {
    const spot = spots[name];
    if (!spot) continue;
    const way = spot.way.join();
    if (spot.label === undefined) texts.set(way, word);
    else labels.set(way, { ...labels.get(way), [spot.label]: word });
  }
  const again = ({ name, attrs, kids }: El, way: readonly number[]): Tree => ({
    name,
    attributes: { ...named(attrs), ...labels.get(way.join()), class: `copied-${name}` },
    inside: kids
      .map((kid, at) => {
        const there = [...way, at];
        return 'kids' in kid ? change(again(kid, there), there.join()) : (texts.get(there.join()) ?? `${kid.text} ${String(kid.n)}`);
      })
      .filter((piece) => piece !== null),
  });
  return again(tree, []);
}

// The copy's own made-up ids stand in the page until a `rename`.
function named(attrs: El['attrs']): Tree['attributes'] {
  return Object.fromEntries(Object.entries(attrs).map(([name, value]) => [name, name === 'id' || pointers.includes(name) ? value.split(' ').map(asItIs).join(' ') : value]));
}
