// The page's script, in the extension's own world. The list below is
// what it starts on the seller live page: a module adds its own part.
import { defineContentScript } from 'wxt/utils/define-content-script';
import { capture, type FindSeat } from '@/page-capture';
import { quietChat } from '@/quiet-chat';
import { questions } from '@/questions';
import { fill, notice, own, screen } from '@/screen';
import { type PagePart, startPage } from '@/shell';

// Capture's button stands in the helper's box, and its lines in the
// notice. The two modules do not know of each other.
const seat: FindSeat = (life, styles) => {
  const place = fill(life, 'tools', styles);
  return place.ok ? { place: place.value, say: (tone, line) => notice(life, tone, line), own } : undefined;
};

// `screen` comes before every part that fills one of its places.
const parts: readonly PagePart[] = [screen, capture(seat), quietChat, questions];

export default defineContentScript({
  // Every page of the host: a seller may come to the show by a move,
  // and Chrome starts a script at a load alone.
  matches: ['https://www.whatnot.com/*'],
  // Whatnot's own listeners need not get WXT's message.
  noScriptStartedPostMessage: true,
  main() {
    startPage(parts);
  },
});
