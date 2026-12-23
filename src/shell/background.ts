// The background part: opens the door and closes the storage, before
// it waits for anything. Chrome may stop it at any time (L2).
import { type Close, type Entry, open, record, type Table } from '@/router';
import { sellerPage } from './seller-page';

// Its answer says no more than that the door takes the page for a seller's.
const hello: Entry<'shell.hello'> = {
  from: ['page'],
  asks: record({}),
  answer: () => Promise.resolve({ ok: true, value: null }),
};

/**
 * For the background part's first turn, with every other module's
 * entries and with what closes the storage. That is handed in, since the
 * page's script has this module too and may hold nothing that opens
 * the storage (D13).
 */
export function startBackground(others: Omit<Table, 'shell.hello'>, shut: () => Promise<unknown>): Close {
  const close = open({ ...others, 'shell.hello': hello }, sellerPage);
  // Where Chrome refuses, each read and save asks the closing again.
  shut().catch(reportError);
  return close;
}
