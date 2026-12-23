// A make of this module's own tests: the least page that the fake can
// draw a show into, with one element that no other page of its has.
import type { Make } from '../../fakes/whatnot/index';

type El = Make['page']['tree'];
const el = (name: string, attrs: El['attrs'] = {}, ...kids: El['kids'][number][]): El => ({ name, attrs, kids });

/** Finds the element that this make alone holds. */
export const OWN = 'mark[title="Text 1"]';

export const make: Make = {
  page: {
    tree: el(
      'html',
      {},
      el('head'),
      el('body', {}, el('mark', { title: 'Text 1' }), el('header'), el('div', {}, el('video')), el('section', {}, el('ul')), el('div'), el('aside', {}, el('ol'))),
    ),
    spots: {
      head: { way: [1, 1] },
      video: { way: [1, 2] },
      chat: { way: [1, 3] },
      lines: { way: [1, 3, 0] },
      auction: { way: [1, 4] },
      lineup: { way: [1, 5] },
      waiting: { way: [1, 5, 0] },
    },
  },
  pieces: {},
};
