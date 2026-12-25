// The questions, for any module's end-to-end test: this file holds this
// module's own words, so that no other test has to.
import type { Locator, Page } from '@playwright/test';
import { helperScreen } from '../screen/hands';

/** The rows of the open questions, from the top. A row's text holds the name and the words. */
export function openQuestions(page: Page): Locator {
  return helperScreen(page).getByRole('list', { name: 'Open questions', exact: true }).getByRole('listitem').filter({ has: page.getByRole('button', { name: 'Answered', exact: true }) });
}

/** That row's tick. */
export function tickOf(row: Locator): Locator {
  return row.getByRole('button', { name: 'Answered', exact: true });
}
