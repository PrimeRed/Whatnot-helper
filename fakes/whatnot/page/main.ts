// The fake's page, in the browser: the screen of the address the tab is
// at. It sets no timer and reads no time: the test tells it where the
// show stands.
import type { Start, Told } from '../files';
import { dress, turnTo } from './names.js';
import { setSize } from './picture.js';
import { liveScreen, otherScreen, served } from './screens.js';
import { adopt, settle, type Tree } from './tree.js';

declare global {
  interface Window {
    /** Takes from the test all that the live screen is drawn from. */
    fakeWhatnot?: (told: Told) => void;
  }
}

function takeStart(): Start {
  const data = document.querySelector('script[type="application/json"]');
  if (!data) throw new Error('The fake page came without its data.');
  data.remove();
  return JSON.parse(data.textContent) as Start;
}

const start = takeStart();
let { told } = start;
setSize(start.picture);
turnTo(told.changes.names);
dress();

let drawn = served;
adopt(document.documentElement, drawn);
function draw(next: Tree): void {
  settle(document.documentElement, drawn, next);
  drawn = next;
}

// A part of the page that an address names after `#` is no other address.
const isLive = () => location.href.split('#')[0] === start.live;
let live: boolean | null = null;

function show(): void {
  if (live !== isLive()) {
    live = isLive();
    // A copy's page may be made of what the other screen is made of: it
    // goes whole, so that nothing of one is kept in the other.
    if (start.make) draw(served);
  }
  draw(live ? liveScreen(start, told, moves) : otherScreen(start, moves));
}

function moves(link: Element): void {
  link.addEventListener('click', (event) => {
    if (!(event instanceof MouseEvent) || !(link instanceof HTMLAnchorElement)) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', link.href);
    show();
  });
}
window.addEventListener('popstate', show);

window.fakeWhatnot = (next) => {
  told = next;
  turnTo(told.changes.names);
  show();
};

show();
