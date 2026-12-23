// The changes of structure a tab was told, as data: the fake keeps
// them for each tab, and the page is drawn from them.

export type Part = 'head' | 'video' | 'chat' | 'auction' | 'lineup';

export type Changes = {
  /** Which set of class names and ids the page wears. */
  readonly names: number;
  /** The parts that are not as the page first made them. */
  readonly parts: Readonly<Partial<Record<Part, 'removed' | 'remade'>>>;
};

export const unchanged: Changes = { names: 0, parts: {} };

export function renamed(from: Changes): Changes {
  return { ...from, names: from.names + 1 };
}

export function removed(from: Changes, part: Part): Changes {
  return { ...from, parts: { ...from.parts, [part]: 'removed' } };
}

/** A part that was removed stays out of the page until its `restored`. */
export function remade(from: Changes, part: Part): Changes {
  if (from.parts[part] === 'removed') return from;
  return { ...from, parts: { ...from.parts, [part]: 'remade' } };
}

export function restored(from: Changes, part: Part): Changes {
  return { ...from, parts: Object.fromEntries(Object.entries(from.parts).filter(([other]) => other !== part)) };
}
