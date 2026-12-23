// The page's script, in the extension's own world. The list below is
// what it starts on the seller live page: a module adds its own part.
import { defineContentScript } from 'wxt/utils/define-content-script';
import { capture } from '@/page-capture';
import { type PagePart, startPage } from '@/shell';

const parts: readonly PagePart[] = [capture()];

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
