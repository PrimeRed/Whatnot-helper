// The four things that the project's check of a saved copy refuses:
// "The file" in docs/modules/page-capture.md.
import { describe, expect, it } from 'vitest';
import { isClean } from './clean';

describe('what the check of a saved copy refuses', () => {
  it.each([
    ['a script', '<SCRIPT src>'],
    ['an address', '<a href="https://real.example/">'],
    ['an address with no scheme, after a word', 'a//real.example/a'],
    ['one after a quote', '<img src="//real.example/a">'],
    ['one after a space', 'see //real.example/a'],
    ['one at the start', '//real.example/a'],
    ['an address of another scheme', 'wss://real.example/a'],
    ['a real address beside the made-up one', 'https://example.invalid/ https://real.example/'],
    ['one that begins as the made-up one', 'https://example.invalid.example/'],
    ['an email address', 'rolf@zenith.example'],
    ['a run of 40 letters and digits', 'a1'.repeat(20)],
    ['`sk-` with 16 more', `sk-${'a'.repeat(16)}`],
    ["a token of Whatnot's", 'wn_access_tk_a'],
    ['a signed token', `eyJ${'a'.repeat(10)}.${'b'.repeat(10)}`],
  ])('%s', (_what, text) => {
    expect(isClean(text)).toBe(false);
  });

  it.each([
    ['the made-up address', '<a href="https://example.invalid/">'],
    ['the made-up one with no scheme', '<a href="//example.invalid/">'],
    ['a run of 39', 'a'.repeat(39)],
    ['a made-up text', '<p title="Text 1">'],
  ])('and not %s', (_what, text) => {
    expect(isClean(text)).toBe(true);
  });
});
