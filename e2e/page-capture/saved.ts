// The one way in which an end-to-end test takes a saved copy: it
// presses Capture, and reads what Chrome saved. It finds the button by
// its word, in whichever seat it is.
import { readFile } from 'node:fs/promises';
import type { Download, Page } from '@playwright/test';
import type { CaptureFile } from '../../src/page-capture/index';

/** What Chrome saved, once the save is done. */
export async function read(download: Download): Promise<CaptureFile> {
  return { name: download.suggestedFilename(), text: await readFile(await download.path(), 'utf8') };
}

/** Presses Capture on a page with the helper on, and gives the file. */
export async function saved(page: Page): Promise<CaptureFile> {
  const coming = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Capture', exact: true }).click();
  return read(await coming);
}
