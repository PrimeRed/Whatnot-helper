// Line 2 of docs/modules/page-capture.md: no script, no address, no
// picture and no id from the page is in the copy.
import { describe, expect, it } from 'vitest';
import { bodyOf, copyOf } from './stand-ins.testing';

const EMAIL = 'rolf@zenith.example';
const TOKEN = 'sk-real0123456789abcdef';

describe('2. the copy holds none of it', () => {
  it.each([
    ['a script with code', '<script>real()</script>'],
    ['a script with an address', '<script src="https://real.example/a.js"></script>'],
    ['an `on…` attribute', '<p onclick="real()"></p>'],
    ['a style element', '<style>.real { color: red }</style>'],
    ['a style attribute', '<p style="background: url(https://real.example/a.png)"></p>'],
    ['a comment', '<!-- real --><p><!--real--></p>'],
    ['an address in a link', '<a href="https://real.example/u/real">a</a>'],
    ['an address in a picture', '<img src="https://real.example/a.png" srcset="https://real.example/b.png 2x">'],
    ['an address in a form', '<form action="https://real.example/pay"><button formaction="/real">a</button></form>'],
    ['an address in a `data-` attribute', '<p data-real="https://real.example/a"></p>'],
    ['a drawn `svg`', '<svg viewBox="0 0 1 1" class="real"><title>real</title><path d="real"></path></svg>'],
    ['a `data:` picture', '<img src="data:image/png;base64,realrealrealrealrealrealrealrealrealrealreal">'],
    ['an `id`', '<p id="real"></p>'],
    ['an `id` that is pointed to', '<label for="real">a</label><input id="real">'],
    ['a class name', '<p class="real"></p>'],
    ['an email address, as words', `<p>${EMAIL}</p>`],
    ['an email address, in attributes', `<p title="${EMAIL}" data-mail="${EMAIL}" role="${EMAIL}"></p>`],
    ['a token, as words', `<p>${TOKEN}</p>`],
    ['a token, in attributes', `<p title="${TOKEN}" data-key="${TOKEN}" id="${TOKEN}" type="${TOKEN}"></p>`],
    ['a `noscript`, a `template`, a `link`, a `meta` and a `base`', '<noscript>real</noscript><template><p>real</p></template><link href="real"><meta content="real"><base href="real">'],
  ])('%s', (_what, page) => {
    const lines = copyOf(page).lines.join('\n');
    expect(lines).toContain('<body');
    expect(lines).not.toMatch(/real|zenith|rolf|sk-/i);
    expect(lines.replaceAll(' href="https://example.invalid/"', '')).not.toMatch(/\/\/|url|data:|@/);
  });

  it('leads every link, and nothing else, to the made-up address', () => {
    expect(bodyOf('<a href="/real">a</a><map><area href="javascript:real()"></map><a>b</a><p href="/real"></p>')).toEqual([
      '<a href="https://example.invalid/">', 'Text 1', '</a>',
      '<map>', '<area href="https://example.invalid/"/>', '</map>',
      '<a>', 'Text 2', '</a>',
      '<p></p>',
    ]);
  });

  it('keeps each picture, with nothing inside', () => {
    const page = '<img src="a"><canvas><p>real</p></canvas><video src="a"><source src="b">real</video><svg><g><title>real</title></g></svg><math><mi>x</mi></math>';
    expect(bodyOf(page)).toEqual(['<img/>', '<canvas></canvas>', '<video></video>', '<svg></svg>', '<math></math>']);
  });
});
