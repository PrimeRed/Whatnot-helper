// Which of Whatnot's addresses are a seller live page, as the owner
// gave it, and which show's: the one place that knows.
const HOST = 'https://www.whatnot.com';
// The show's own code, with nothing below it.
const SHOW = /^\/dashboard\/live\/([^/]+)\/?$/;

/** The show's code, as the address has it, or `null` where a seller runs no show. */
export function showOf({ origin, pathname }: URL): string | null {
  return (origin === HOST ? SHOW.exec(pathname)?.[1] : undefined) ?? null;
}

/** Whether a seller runs a show from the page at this address. */
export function sellerPage(address: URL): boolean {
  return showOf(address) !== null;
}

/** One show's page is one place, and all other addresses are one together. */
export function placeOf(address: URL): string {
  return showOf(address) ?? '';
}
