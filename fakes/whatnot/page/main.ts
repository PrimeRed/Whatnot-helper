// The fake's page, in the browser: the top, and under it the screen of
// the address the tab is at. It sets no timer and reads no time.
import type { Changes, Part } from '../changes';
import type { Start } from '../files';
import { el } from './element.js';
import { dress, turnTo } from './names.js';
import { foot, makersOf } from './parts.js';
import { plain } from './plain.js';

declare global {
  interface Window {
    /** Takes the tab's changes of structure from the test, whole. */
    fakeWhatnot?: (changes: Changes) => void;
  }
}

function takeStart(): Start {
  const data = document.querySelector('script[type="application/json"]');
  if (!data) throw new Error('The fake page came without its data.');
  data.remove();
  return JSON.parse(data.textContent) as Start;
}

const start = takeStart();
let changes = start.changes;
turnTo(changes.names);
dress();

const link = el('a', { class: 'top-link' });
const main = el('main', { class: 'screen' });
document.body.append(
  el('header', { class: 'top' }, el('img', { class: 'logo', src: `${location.origin}/made-up/logo.svg`, alt: 'Made-up Whatnot' }), link, el('img', { class: 'portrait', src: `${location.origin}/made-up/portrait.svg`, alt: 'You' })),
  main,
);

const makers = makersOf(start);
const order = Object.keys(makers) as Part[];
const drawn = new Map<Part, HTMLElement>();
let last: HTMLElement | null = null; // what stands under the parts

// Puts a part in its place, as the changes have it, for the one there.
function draw(part: Part): void {
  drawn.get(part)?.remove();
  drawn.delete(part);
  const change = changes.parts[part];
  if (change === 'removed') return;
  const made = makers[part]();
  const element = change === 'remade' ? plain(made) : made;
  const next = order.slice(order.indexOf(part) + 1).find((other) => drawn.has(other));
  main.insertBefore(element, (next && drawn.get(next)) ?? last);
  drawn.set(part, element);
}

// A part of the page that an address names after `#` is no other address.
const isLive = () => location.href.split('#')[0] === start.live;
let live: boolean | null = null;

function show(): void {
  if (live === isLive()) return;
  live = isLive();
  drawn.clear();
  last = live ? foot(start.planted) : null;
  link.href = live ? start.elsewhere : start.live;
  link.textContent = live ? 'Leave the show' : 'Go to the show';
  if (last) {
    main.replaceChildren(last);
    for (const part of order) draw(part);
  } else {
    main.replaceChildren(el('h1', { class: 'title' }, 'Products'), el('p', { class: 'words' }, 'Nothing of the show is on this screen.'));
  }
}

link.addEventListener('click', (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  show();
});
window.addEventListener('popstate', show);

window.fakeWhatnot = (next) => {
  const before = changes;
  changes = next;
  turnTo(changes.names);
  if (!live) return;
  for (const part of order) if (before.parts[part] !== changes.parts[part]) draw(part);
};

show();
