// The tree of a saved copy, and how a thing in it is pointed to.
export type Txt = { text: 'Text' | 'Number' | 'Money' | 'Time'; n: number };
export type El = { name: string; attrs: Record<string, string>; kids: (El | Txt)[] };

/** The way from a tree's top down, as which child at each level, to an element or a text. For a label, that attribute's name too. */
export type Spot = { way: number[]; label?: string };
/** Finds each spot in a tree that fits. */
export type Find = (tree: El) => Spot[];

export const isElement = (node: El | Txt | undefined): node is El => node !== undefined && 'kids' in node;

export function nodeAt(tree: El, way: readonly number[]): El | Txt | undefined {
  let found: El | Txt | undefined = tree;
  for (const child of way) found = isElement(found) ? found.kids[child] : undefined;
  return found;
}

export function elementAt(tree: El, way: readonly number[]): El | undefined {
  const found = nodeAt(tree, way);
  return isElement(found) ? found : undefined;
}

type Met = { node: El | Txt; way: number[]; above: readonly El[] };

/** Everything in a tree, its top first, in the page's order. */
function* walk(node: El | Txt, way: number[] = [], above: readonly El[] = []): Generator<Met> {
  yield { node, way, above };
  if (!isElement(node)) return;
  for (const [at, kid] of node.kids.entries()) yield* walk(kid, [...way, at], [...above, node]);
}

/** Finds the elements that fit. `above` is what an element is inside, the nearest last. */
export const elements = (fits: (element: El, above: readonly El[]) => boolean): Find =>
  (tree) => [...walk(tree)].filter(({ node, above }) => isElement(node) && fits(node, above)).map(({ way }) => ({ way }));

/** Finds the texts that fit. */
export const words = (fits: (text: Txt, above: readonly El[]) => boolean): Find =>
  (tree) => [...walk(tree)].filter(({ node, above }) => !isElement(node) && fits(node, above)).map(({ way }) => ({ way }));

/** How many elements a tree has, its top among them. */
export const sizeOf = (tree: El): number => tree.kids.reduce((size, kid) => size + (isElement(kid) ? sizeOf(kid) : 0), 1);
