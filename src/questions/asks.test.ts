// Line 1 of docs/modules/questions.md: which words ask something, by
// the rule of Behaviour.
import { describe, expect, it } from 'vitest';
import { asks } from './asks';

const ASKING = ['who', 'whose', 'what', 'when', 'where', 'why', 'which', 'how', 'any', 'anyone', 'anybody'];
const ASKING_IS = ["who's", "what's", "when's", "where's", "how's"];
const HELPING = ['is', 'are', 'was', 'were', 'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'has', 'have'];
const HELPING_NOT = ["isn't", "aren't", "wasn't", "weren't", "don't", "doesn't", "didn't", "can't", "couldn't", "won't", "wouldn't", "shouldn't", "hasn't", "haven't"];
const SUBJECT = ['i', 'you', 'u', 'we', 'he', 'she', 'it', 'they', 'this', 'that', 'these', 'those', 'there', 'the', 'your', 'ur', 'my', 'any', 'anyone', 'anybody', 'someone'];

/** A word as it may be typed: small, with a capital, in capitals, and with its apostrophe curly or left out. */
const typed = (word: string): string[] => [...new Set([word, word.replace(/^./, (first) => first.toUpperCase()), word.toUpperCase(), word.replace("'", '\u2019'), word.replace("'", '')])];

describe('1. what asks', () => {
  it.each([
    'is it real??', '$50?', 'shipping combined ?', 'see https://a.example/?q=1 ok?',
    'how much is shipping', 'love it! does it come with the box', 'hey, is this the automatic', 'nice. what size', 'ok? any box',
    '"how" thick', '- how thick', '😀 how thick', 'is, it running? yes',
  ])('%s', (text) => {
    expect(asks(text)).toBe(true);
  });

  it.each([...ASKING, ...ASKING_IS].flatMap(typed))('a beginning with the asking word %s', (word) => {
    expect(asks(`${word} strap`)).toBe(true);
    expect(asks(`nice strap, ${word} strap`)).toBe(true);
  });

  it.each([...HELPING, ...HELPING_NOT].flatMap(typed))('a beginning with the helping word %s, and a subject word alone after it', (word) => {
    expect(asks(`${word} it gold`)).toBe(true);
    expect(asks(`${word} gold it`)).toBe(false);
    expect(asks(word)).toBe(false);
  });

  it.each(SUBJECT.flatMap(typed))('a helping word with the subject word %s after it', (word) => {
    expect(asks(`is ${word} gold`)).toBe(true);
  });
});

describe('1. what does not ask', () => {
  it.each(SUBJECT.filter((word) => !ASKING.includes(word)).flatMap(typed))('a beginning with the subject word %s', (word) => {
    expect(asks(`${word} gold`)).toBe(false);
  });

  it.each([
    '', '??', '? ?', '😀?', 'see https://a.example/?q=1', "can't wait", 'will bid 50', 'have a good night',
    'nice piece', 'the one with what looks gold', 'so is the crystal sapphire', "we're the first here", 'however', 'is. it',
  ])('%s', (text) => {
    expect(asks(text)).toBe(false);
  });
});
