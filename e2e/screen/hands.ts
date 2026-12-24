// The helper's screen, for any module's end-to-end test: this file
// holds this module's own words, so that no other test has to.
import type { Locator, Page } from '@playwright/test';

/** The lifted screen, in sight only while it shows. */
export function helperScreen(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Whatnot-helper', exact: true });
}

/** The switch in sight, on whichever screen shows. */
export function theSwitch(page: Page): Locator {
  return page.getByRole('button', { name: /^(Whatnot|Helper) \(F2\)$/ });
}
