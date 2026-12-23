// The nine forms that a check is put together from. Each judges what
// Chrome carried: text, numbers, yes or no, nothing, lists and records.
const passes: unique symbol = Symbol('passes');

/**
 * What a value has to be. The forms of this file alone make one, and
 * only the door runs one: `passes` is not given out.
 */
export interface Check<out T> {
  readonly [passes]: (value: unknown) => value is T;
}

const made = <T>(judge: (value: unknown) => value is T): Check<T> => ({ [passes]: judge });

/** Whether a check lets a value through. For the door. */
export const lets = <T>(check: Check<T>, value: unknown): value is T => check[passes](value);

export const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const within = (value: unknown, least: number, most: number): value is number =>
  typeof value === 'number' && value >= least && value <= most;

const upTo = (value: unknown, most: number): value is string => typeof value === 'string' && value.length <= most;

/** Yes or no. */
export const flag: Check<boolean> = made((value) => typeof value === 'boolean');

/** A whole number from `least` to `most`. */
export function whole(least: number, most: number): Check<number> {
  return made((value): value is number => within(value, least, most) && Number.isInteger(value));
}

/** A number from `least` to `most`. */
export function amount(least: number, most: number): Check<number> {
  return made((value): value is number => within(value, least, most));
}

/** One of these names. */
export function oneOf<N extends string>(...names: N[]): Check<N> {
  return made((value): value is N => names.some((one) => one === value));
}

/**
 * What code goes by, such as an id: 1 to `most` of the letters a to z,
 * large or small, digits, `-` and `_`. It is no address, and cannot
 * bend one that it is put into.
 */
export function name(most: number): Check<string> {
  return made((value): value is string => upTo(value, most) && /^[A-Za-z0-9_-]+$/.test(value));
}

/** Any text of up to `most` characters. It may be an address, as text. */
export function words(most: number): Check<string> {
  return made((value): value is string => upTo(value, most));
}

/** What `check` lets through, or nothing. */
export function orNothing<T>(check: Check<T>): Check<T | null> {
  return made((value): value is T | null => value === null || lets(check, value));
}

/** A list of up to `most`, each let through by `each`. */
export function list<T>(each: Check<T>, most: number): Check<T[]> {
  return made((value): value is T[] => Array.isArray(value) && value.length <= most && value.every((one) => lets(each, one)));
}

/** A record of these fields and no other, each let through by its check. */
export function record<F>(fields: { [K in keyof F]: Check<F[K]> }): Check<F> {
  // A map knows no names but these, as a record knows `__proto__`.
  const asked = new Map(Object.entries<Check<unknown>>(fields));
  return made((value): value is F => {
    if (!isRecord(value)) return false;
    const held = Object.entries(value);
    return held.length === asked.size && held.every(([field, one]) => {
      const check = asked.get(field);
      return check !== undefined && lets(check, one);
    });
  });
}
