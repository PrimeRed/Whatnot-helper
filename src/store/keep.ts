// Closing, tidying, reading and saving, in the background part, for
// any list of items.
import type { Result, Wire } from '@/types';
import { closedArea, helperVersion } from './area';
import { type AnyList, type Failed, type Line, lineOf, type ListOf, type Value } from './list';

// Every key of this module begins so. Any other is another's.
const OURS = 'item:';
const keyOf = (item: string): string => OURS + item;

/** What the area holds under an item's key. */
type Kept = { readonly version: number; readonly value: Wire };

const isKept = (held: unknown): held is Kept =>
  typeof held === 'object' && held !== null &&
  'version' in held && typeof held.version === 'number' &&
  'value' in held && held.value !== null;

// Does something with the closed area. A refusal of Chrome's is a
// reason, and its text goes no further (D13).
async function withArea<T>(work: (area: Awaited<ReturnType<typeof closedArea>>) => Promise<T>): Promise<Result<T, Failed>> {
  try {
    return { ok: true, value: await work(await closedArea()) };
  } catch {
    return { ok: false, reason: { kind: 'failed' } };
  }
}

function renewed<V>({ renew }: Line<V>, { version, value }: Kept): V | null {
  try {
    return renew?.(value, version) ?? null;
  } catch (fault) {
    // A fault of the item's own code, for the browser to show.
    reportError(fault);
    return null;
  }
}

// Only this module writes its keys, so the version says what a value is.
function today<V>(line: Line<V>, held: unknown): V {
  if (isKept(held)) {
    if (held.version === line.version) return held.value as V;
    const value = held.version < line.version ? renewed(line, held) : null;
    if (value !== null) return value;
  }
  // A copy, so that whoever reads it cannot change the list.
  return structuredClone(line.start);
}

/** Gives an item's value. It never writes. */
export async function readFrom<V, I extends keyof V & string>(list: ListOf<V>, item: I): Promise<Result<V[I], Failed>> {
  const key = keyOf(item);
  const held = await withArea(async (area) => (await area.get(key))[key]);
  return held.ok ? { ok: true, value: today(list[item], held.value) } : held;
}

/** Keeps each value at its item's version, all of them or none. */
export function saveAll(list: AnyList, values: Readonly<Record<string, Value>>): Promise<Result<null, Failed>> {
  return withArea(async (area) => {
    const kept = Object.entries(values).map(([item, value]) => [keyOf(item), { version: list[item]?.version, value }]);
    await area.set(Object.fromEntries(kept) as Record<string, unknown>);
    return null;
  });
}

/** Keeps one item's value, in the place of what was there. */
export function saveTo<V, I extends keyof V & string>(list: ListOf<V>, item: I, value: V[I]): Promise<Result<null, Failed>> {
  return saveAll(list as AnyList, { [item]: value as Value });
}

/** This module's own item: the helper's version that last tidied. */
export type Tidied = { 'store.tidied': string };

/** Closes the area, and tidies it once for each version of the helper. */
export async function shutOn(list: ListOf<Tidied>): Promise<Result<null, Failed>> {
  const tidied = await readFrom(list, 'store.tidied');
  if (!tidied.ok) return tidied;
  const removed = await withArea(async (area) => {
    const version = helperVersion();
    if (version === tidied.value) return null;
    const gone = (await area.getKeys()).filter((key) => key.startsWith(OURS) && !lineOf(list, key.slice(OURS.length)));
    if (gone.length > 0) await area.remove(gone);
    return version;
  });
  if (!removed.ok) return removed;
  return removed.value === null ? { ok: true, value: null } : saveTo(list, 'store.tidied', removed.value);
}
