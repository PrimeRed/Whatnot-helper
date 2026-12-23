// Hands a file to Chrome, which saves it as the seller has set it.
import type { CaptureFile } from './file';

/**
 * Presses a link to the browser's own memory. The link is never in the
 * page, so nothing there hears of it, and no request is made. Within a
 * real press alone: Chrome may hold back any other.
 */
export function save({ name, text }: CaptureFile): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = name;
  try {
    link.click();
  } finally {
    // Chrome has taken the file up by now: the save goes on.
    URL.revokeObjectURL(link.href);
  }
}
