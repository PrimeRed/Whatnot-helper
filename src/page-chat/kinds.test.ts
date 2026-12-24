// Acceptance line 2 of docs/modules/page-chat.md: a "joined" line is
// told from a message, and a line of no known shape is not guessed at.
import { describe, expect, it } from 'vitest';
import type { Line } from '@/page-chat';
import { el, hearChat, join, JOINED, line, type Look, other, putChat, useStage } from './stand-ins.testing';

const stage = useStage();

/** What the reader makes of one line. */
function told(made: Element): Line | undefined {
  putChat(made);
  return hearChat(stage.life).events[0]?.lines[0];
}

const looks: [string, Look][] = [
  ['a picture', {}],
  ['a letter for a picture', { picture: 'letter' }],
  ['a badge in a span', { badges: ['inSpan'] }],
  ['a badge in a div', { badges: ['inDiv'] }],
  ['a badge of a word alone', { badges: ['bare'] }],
  ['two badges', { picture: 'letter', badges: ['bare', 'inSpan'] }],
];

describe('2. a line with the shape of a message', () => {
  it.each(looks)('is a message with %s, and holds the name and the words alone', (_, look) => {
    expect(told(line('ada', 'good evening', look))).toEqual({ n: 1, kind: 'say', who: 'ada', text: 'good evening' });
  });

  it.each(looks)('is a join with %s, where its words are a join’s and no more', (_, look) => {
    expect(told(line('ada', JOINED, look))).toEqual({ n: 1, kind: 'join', who: 'ada' });
  });

  it.each(['joined', '👋', 'Joined 👋', 'joined 👋 again', 'I joined 👋', 'joined 👋👋', 'joined 👋🏽', 'followed'])('is a message where it reads `%s`', (text) => {
    expect(told(line('ada', text))).toEqual({ n: 1, kind: 'say', who: 'ada', text });
  });

  it('is a message with a link in its text, whose characters are in the text', () => {
    const link = el('a', { href: 'https://example.invalid/' }, el('div', {}, el('strong', {}, el('span', {}, '@ben'))));
    expect(told(line('ada', [link, ' see you, ', el('a', { href: 'https://example.invalid/' }, 'there'), '.']))).toEqual({ n: 1, kind: 'say', who: 'ada', text: '@ben see you, there.' });
  });

  it('is a message where its words are a picture, which gives no characters', () => {
    expect(told(line('ada', [el('img', { alt: 'a heart' })]))).toEqual({ n: 1, kind: 'say', who: 'ada', text: '' });
  });

  it('keeps words that would be markup as characters', () => {
    const text = '<img src="x"><script>ran = true</script> nice';
    expect(told(line('ada', text))).toEqual({ n: 1, kind: 'say', who: 'ada', text });
  });
});

describe('2. a line of a shape that is not known is a notice with all its words', () => {
  it('those of two elements apart, and those that run on in one together', () => {
    expect(told(other(el('strong', {}, 'ben'), el('span', {}, 'won it for $', '17')))).toEqual({ n: 1, kind: 'notice', text: 'ben won it for $17' });
  });

  it('also where it reads as a join does', () => {
    expect(told(other(JOINED))).toEqual({ n: 1, kind: 'notice', text: JOINED });
  });

  it.each<[string, (made: HTMLElement) => void, string]>([
    ['the picture gone', (made) => made.querySelector('button')?.remove(), 'ada joined 👋'],
    ['no button at the name', (made) => made.querySelector('strong')?.parentElement?.replaceWith(el('strong', {}, 'ada')), 'ada joined 👋'],
    ['more after the words', (made) => made.querySelector('strong')?.closest('div')?.parentElement?.append(el('span', {}, 'twice')), 'ada joined 👋 twice'],
    ['more beside the name and the words', (made) => made.querySelector('button')?.parentElement?.append(el('div', {}, 'Pinned')), 'ada joined 👋 Pinned'],
    ['words of their own beside the name and the words', (made) => made.querySelector('button')?.parentElement?.append('Pinned'), 'ada joined 👋 Pinned'],
    ['words of their own before the words', (made) => made.querySelector('strong')?.closest('div')?.after('to you:'), 'ada to you: joined 👋'],
    ['words of their own around it', (made) => {
      made.append('Reply');
    }, 'ada joined 👋 Reply'],
    ['more beside it', (made) => made.firstElementChild?.append(el('div', {}, 'Reply')), 'ada joined 👋 Reply'],
  ])('with %s', (_, change, text) => {
    const made = join('ada');
    change(made);
    expect(told(made)).toEqual({ n: 1, kind: 'notice', text });
  });

  it('and where it holds nothing, one with no words', () => {
    expect(told(el('div'))).toEqual({ n: 1, kind: 'notice', text: '' });
  });
});
