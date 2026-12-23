// Which of Whatnot's addresses are a seller live page, as the owner
// gave it: the one place that knows.
const HOST = 'https://www.whatnot.com';
// The show's own code, with nothing below it.
const SHOW = /^\/dashboard\/live\/([^/]+)\/?$/;

const showAt = ({ origin, pathname }: URL): string | undefined =>
  origin === HOST ? SHOW.exec(pathname)?.[1] : undefined;

/** Whether a seller runs a show from the page at this address. */
export function sellerPage(address: URL): boolean {
  return showAt(address) !== undefined;
}

/** One show's page is one place, and all other addresses are one together. */
export function placeOf(address: URL): string {
  return showAt(address) ?? '';
}
