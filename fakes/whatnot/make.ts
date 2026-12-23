// A make: the structure of a saved copy of Whatnot's page, as data, for
// the live screen to be drawn from. `fake-from-capture` makes them, and
// says what one holds; its type is written again here, as neither
// module imports the other. The fake reads no more of it than this.
import type { Part } from './changes';

export type El = { readonly name: string; readonly attrs: Readonly<Record<string, string>>; readonly kids: readonly (El | Txt)[] };
/** A made-up text, which reads as its kind and its number. */
export type Txt = { readonly text: 'Text' | 'Number' | 'Money' | 'Time'; readonly n: number };

/** The way from a piece's top down, as which child at each level, to an element, a text, or the element that bears a label. */
export type Spot = { readonly way: readonly number[]; readonly label?: string };
export type Piece = { readonly tree: El; readonly spots: Readonly<Record<string, Spot>> };
export type Kind = 'say' | 'join' | 'notice' | 'product' | 'selling' | 'sold' | 'unsold' | 'idle';

export type Make = {
  /** The whole page, with a spot for each place that the show needs. */
  readonly page: Piece;
  /** An example of each kind, with a spot for each of its words. */
  readonly pieces: Readonly<Partial<Record<Kind, Piece>>>;
};

/** The page's spots that lead to an element. The rest, and all of a piece's, are of words. */
const needed = ['head', 'video', 'chat', 'auction', 'lineup', 'lines', 'waiting'] as const satisfies readonly (Part | 'lines' | 'waiting')[];
const elements: readonly string[] = [...needed, 'box'];

/** Throws where the page cannot be drawn from the make, and names what is wrong. */
export function checkMake({ page, pieces }: Make): void {
  const refuse = (why: string) => new Error(`This make cannot be drawn: ${why}.`);
  if (page.tree.name !== 'html') throw refuse(`its page is a whole one, from \`html\` down, and this is from \`${page.tree.name}\``);
  for (const name of ['head', 'body']) if (!page.tree.kids.some((kid) => 'kids' in kid && kid.name === name)) throw refuse(`its page has no \`${name}\``);
  for (const place of needed) if (!page.spots[place]) throw refuse(`its page has no spot for \`${place}\``);
  // The auction's part gives way to the piece of its state, with all inside it.
  const auction = page.spots.auction?.way ?? [];
  for (const [place, { way }] of Object.entries(page.spots)) {
    if (place !== 'auction' && auction.every((child, level) => way[level] === child)) throw refuse(`the spot of \`${place}\` is in the auction's part, which is another at each state`);
  }
  for (const [kind, piece] of Object.entries({ page, ...pieces })) {
    for (const [word, spot] of Object.entries(piece.spots)) {
      const found = at(piece.tree, spot);
      if (piece === page && elements.includes(word)) {
        if (spot.way.length === 0 || !isElement(found)) throw refuse(`the spot of \`${word}\` leads to no element inside its page`);
      } else if (!(spot.label === undefined ? found && !isElement(found) : isElement(found) && spot.label in found.attrs)) {
        throw refuse(`the spot of \`${word}\` in \`${kind}\` leads to no text and to no label`);
      }
    }
  }
}

function at(tree: El, { way }: Spot): El | Txt | undefined {
  let found: El | Txt | undefined = tree;
  for (const child of way) found = found && 'kids' in found ? found.kids[child] : undefined;
  return found;
}

function isElement(found: El | Txt | undefined): found is El {
  return found !== undefined && 'kids' in found;
}
