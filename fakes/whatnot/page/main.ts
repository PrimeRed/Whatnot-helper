// The fake's page, in the browser: the top, and under it the screen of
// the address the tab is at. It sets no timer and reads no time: the
// test tells it where the show stands.
import type { Part } from '../changes';
import type { Start, Told } from '../files';
import { dress, turnTo } from './names.js';
import { foot, partsOf } from './parts.js';
import { play } from './picture.js';
import { plain } from './plain.js';
import { build, settle, tree, type Tree } from './tree.js';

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
let { changes } = start.told;
let parts = partsOf(start.told.stand);
turnTo(changes.names);
dress();

const link = build(tree('a', { class: 'top-link' }));
const main = build(tree('main', { class: 'screen' }));
const picture = (name: string, alt: string) => tree('img', { class: name, src: `${location.origin}/made-up/${name}.svg`, alt });
const top = build(tree('header', { class: 'top' }, picture('logo', 'Made-up Whatnot'), picture('portrait', 'You')));
top.insertBefore(link, top.lastChild);
document.body.append(top, main);

const order = Object.keys(parts) as Part[];
const drawn = new Map<Part, { readonly element: HTMLElement; tree: Tree }>();
let last: HTMLElement | null = null; // what stands under the parts

const shaped = (part: Part): Tree => (changes.parts[part] === 'remade' ? plain(parts[part]) : parts[part]);

// Puts a part in its place, as the changes have it, for the one there.
function draw(part: Part): void {
  drawn.get(part)?.element.remove();
  drawn.delete(part);
  if (changes.parts[part] === 'removed') return;
  const made = shaped(part);
  const element = build(made);
  const video = element.querySelector('video');
  if (video) play(video, start.picture);
  const next = order.slice(order.indexOf(part) + 1).find((other) => drawn.has(other));
  main.insertBefore(element, (next && drawn.get(next)?.element) ?? last);
  drawn.set(part, { element, tree: made });
}

// Has a part that is there say where the show now stands.
function follow(part: Part): void {
  const there = drawn.get(part);
  if (!there) return;
  const next = shaped(part);
  if (settle(there.element, there.tree, next)) there.tree = next;
  else draw(part);
}

// A part of the page that an address names after `#` is no other address.
const isLive = () => location.href.split('#')[0] === start.live;
let live: boolean | null = null;

function show(): void {
  if (live === isLive()) return;
  live = isLive();
  drawn.clear();
  last = live ? build(foot(start.planted)) : null;
  link.href = live ? start.elsewhere : start.live;
  link.textContent = live ? 'Leave the show' : 'Go to the show';
  if (last) {
    main.replaceChildren(last);
    for (const part of order) draw(part);
  } else {
    main.replaceChildren(build(tree('h1', { class: 'title' }, 'Products')), build(tree('p', { class: 'words' }, 'Nothing of the show is on this screen.')));
  }
}

link.addEventListener('click', (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  show();
});
window.addEventListener('popstate', show);

window.fakeWhatnot = (told) => {
  const before = changes;
  changes = told.changes;
  parts = partsOf(told.stand);
  turnTo(changes.names);
  if (!live) return;
  for (const part of order) {
    if (before.parts[part] === changes.parts[part]) follow(part);
    else draw(part);
  }
};

show();
