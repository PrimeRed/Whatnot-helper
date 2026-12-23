// The page's two screens, each as the tree of the whole page.
import type { Part } from '../changes';
import type { Start, Told } from '../files';
import { copied } from './copied.js';
import { foot, partsOf } from './parts.js';
import { playedIn } from './picture.js';
import { plain } from './plain.js';
import { tree, type Tree } from './tree.js';

const page = (...inside: Tree['inside']) => tree('html', { lang: 'en' }, tree('head', {}, tree('title', {}, 'Made-up Whatnot')), tree('body', {}, ...inside));

/** The page as it is served: neither screen is drawn yet. */
export const served = page();

/** The live screen, as the test has it now. */
export function liveScreen({ make, elsewhere, planted }: Start, told: Told, moves: Moves): Tree {
  if (make) return copied(make, told);
  const parts = Object.entries({ ...partsOf(told.stand) }).flatMap(([part, made]) => {
    const change = told.changes.parts[part as Part];
    if (change === 'removed') return [];
    return [change === 'remade' ? plain(made) : playedIn(made)];
  });
  return page(top(elsewhere, 'Leave the show', moves), tree('main', { class: 'screen' }, ...parts, foot(planted)));
}

/** The other screen, which holds nothing of the show. */
export function otherScreen({ live }: Start, moves: Moves): Tree {
  return page(
    top(live, 'Go to the show', moves),
    tree('main', { class: 'screen' }, tree('h1', { class: 'title' }, 'Products'), tree('p', { class: 'words' }, 'Nothing of the show is on this screen.')),
  );
}

/** Has a press of the link move without a reload. */
type Moves = (link: Element) => void;

// The page's own pictures stand here alone.
function top(href: string, words: string, moves: Moves): Tree {
  const picture = (name: string, alt: string) => tree('img', { class: name, src: `${location.origin}/made-up/${name}.svg`, alt });
  return tree('header', { class: 'top' }, picture('logo', 'Made-up Whatnot'), { ...tree('a', { class: 'top-link', href }, words), made: moves }, picture('portrait', 'You'));
}
