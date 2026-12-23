// The one rule of what is found: a place is, where exactly one element
// fits. With none and with two, nothing here picks one (L1).

/** The element of each place, by the place's name. */
export type Places<Name extends string> = Readonly<Record<Name, Element>>;

/** What a finder gives: for each place, every element that fits. */
export type Fits<Name extends string> = Readonly<Record<Name, Iterable<Element>>>;

/** The places, or nothing unless each of them is found once. */
export function foundOnce<Name extends string>(fits: Fits<Name>): Places<Name> | undefined {
  const places: [string, Element][] = [];
  for (const [name, elements] of Object.entries<Iterable<Element>>(fits)) {
    const [one, ...more] = new Set(elements);
    if (one === undefined || more.length > 0) return undefined;
    places.push([name, one]);
  }
  return Object.fromEntries(places) as Places<Name>;
}

/** Whether both are the same elements at the same places. */
export function samePlaces(a: Places<string>, b: Places<string>): boolean {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name]);
}
