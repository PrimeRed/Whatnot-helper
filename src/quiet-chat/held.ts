// The lines that the list holds, the oldest first, and which of them go
// as more come: docs/modules/quiet-chat.md, "How much it holds".
import type { Line } from '@/page-chat';

/** A line that is held, and its element while it shows. */
export type Held = { readonly line: Line; row?: HTMLElement };

/** So many of the newest messages and notices, and so many of the newest joins since the oldest of those. The rest is what goes. */
export function cut(all: readonly Held[], most: number): { kept: Held[]; gone: Held[] } {
  const joins = all.reduce((sum, { line }) => (line.kind === 'join' ? sum + 1 : sum), 0);
  let joinsOver = joins - most;
  let wordsOver = all.length - joins - most;
  // While older messages go, the joins among them go too, up to the
  // first message that stays.
  let among = wordsOver > 0;
  const kept: Held[] = [];
  const gone: Held[] = [];
  for (const one of all) {
    if (one.line.kind === 'join') {
      if (among || joinsOver > 0) gone.push(one);
      else kept.push(one);
      joinsOver -= 1;
    } else if (wordsOver > 0) {
      gone.push(one);
      wordsOver -= 1;
    } else {
      among = false;
      kept.push(one);
    }
  }
  return { kept, gone };
}
