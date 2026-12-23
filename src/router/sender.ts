// Who sent a message, by what Chrome says of the sender.
import type { Asker } from './list';

/** What Chrome says of a sender, as far as the door asks. */
export type Sender = {
  readonly id?: string;
  readonly origin?: string;
  readonly frameId?: number;
  readonly tab?: { readonly url?: string };
};

/** Which of the two that may ask a sender is, or neither. `id` is the extension's own. */
export function askerOf(sender: Sender, id: string, sellerPage: (address: URL) => boolean): Asker | null {
  if (sender.id !== id) return null;
  if (sender.origin === `chrome-extension://${id}`) {
    // A page of the helper's in no tab comes with neither tab nor frame.
    return sender.tab === undefined || sender.frameId === 0 ? 'own' : null;
  }
  // The tab's address, not `sender.url`: that one stays the address
  // the page was loaded at, however the page has moved since.
  const now = sender.tab?.url;
  if (sender.frameId !== 0 || now === undefined || !URL.canParse(now)) return null;
  const address = new URL(now);
  return address.origin === sender.origin && sellerPage(address) ? 'page' : null;
}
