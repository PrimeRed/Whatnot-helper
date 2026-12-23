// Line 5 of docs/modules/page-capture.md: `scrub` reads the page and
// changes nothing, and counts what it took out.
import { describe, expect, it } from 'vitest';
import { scrub } from '@/page-capture';
import { copyOf, find, pageOf } from './stand-ins.testing';

const NONE = { texts: 0, addresses: 0, scripts: 0, pictures: 0, ids: 0, others: 0, unread: 0 };

describe('5. `scrub` reads the page and changes nothing', () => {
  it('the page is as before, and an observer saw no change', () => {
    const page = pageOf('<!-- a --><main id="m" class="b"><label for="f">c</label><input id="f"><svg><path></path></svg><script>d()</script></main>');
    const [before, elements] = [page.documentElement.outerHTML, [...page.querySelectorAll('*')]];
    const observer = new MutationObserver(() => undefined);
    observer.observe(page, { subtree: true, childList: true, attributes: true, characterData: true });
    scrub(page.documentElement);
    expect(observer.takeRecords()).toEqual([]);
    observer.disconnect();
    expect(page.documentElement.outerHTML).toBe(before);
    expect([...page.querySelectorAll('*')].every((element, at) => element === elements[at])).toBe(true);
  });

  it('leaves out the elements it is given, and counts nothing of them', () => {
    const page = pageOf('<p>a</p><section id="ours" class="b" title="c"><script></script><img>d</section>');
    const ours = find(page, 'section');
    ours.attachShadow({ mode: 'open' }).append('e');
    const copy = scrub(page.documentElement, [ours]);
    expect(copy.lines).toEqual(['<html>', ' <head></head>', ' <body>', '  <p>', '   Text 1', '  </p>', ' </body>', '</html>']);
    expect(copy.took).toEqual({ ...NONE, texts: 1 });
  });

  it("leaves out the helper's marks, and the `popover` of a marked `video`, uncounted", () => {
    const page = pageOf('<video data-whatnot-helper-video="" popover="manual"></video>');
    page.documentElement.setAttribute('data-whatnot-helper', 'on');
    const copy = scrub(page.documentElement);
    expect(copy.lines).toEqual(['<html>', ' <head></head>', ' <body>', '  <video></video>', ' </body>', '</html>']);
    expect(copy.took).toEqual({ ...NONE, pictures: 1 });
  });

  it.each([
    ['a `video` with no mark', '<video popover="manual"></video>', { ...NONE, pictures: 1, others: 1 }],
    ['another element that bears a mark', '<p data-whatnot-helper-x popover="manual"></p>', { ...NONE, others: 1 }],
  ])('counts the `popover` of %s', (_what, body, took) => {
    expect(copyOf(body).took).toEqual(took);
  });

  it('counts an open shadow root and an `iframe`, and reads neither', () => {
    const page = pageOf('<div>a</div><iframe title="b">inside</iframe>');
    const inside = page.createElement('button');
    inside.append('inside');
    find(page, 'div').attachShadow({ mode: 'open' }).append(inside);
    find(page, 'iframe').append(page.createElement('button'));
    const copy = scrub(page.documentElement);
    expect(copy.lines).toEqual(['<html>', ' <head></head>', ' <body>', '  <div>', '   Text 1', '  </div>', '  <iframe title="Text 2"></iframe>', ' </body>', '</html>']);
    expect(copy.took).toEqual({ ...NONE, texts: 2, unread: 2 });
  });

  it.each([
    ['texts', 3, '<p title="a">b</p><img alt=""> <i>c</i>'],
    ['addresses', 8, '<a href="a"></a><img src="a" srcset="a"><form action="a"><button formaction="a"></button></form><video poster="a"><source src="a"></video><svg><use xlink:href="a"></use></svg>'],
    ['scripts', 4, '<script></script><p onclick="a" onfocus="a"></p><svg><script></script></svg>'],
    ['pictures', 5, '<img><canvas></canvas><video></video><svg><g></g></svg><math></math>'],
    ['ids', 4, '<p id="a"></p><i id="b"></i><label for="a"></label><svg><path id="c"></path></svg><style id="d"></style>'],
    // A comment, two elements, two attributes, a pointer to nothing, and in the picture an element with an attribute.
    ['others', 8, '<!-- a --><style></style><link class="a"><p data-a="a" for="a"></p><svg><path d="a"></path></svg>'],
    ['unread', 2, '<iframe></iframe><p><iframe></iframe></p>'],
  ] as const)('counts the %s: %i', (kind, count, body) => {
    expect(copyOf(body).took[kind]).toBe(count);
  });

  // In Chromium a form's fields stand in for what the form itself says
  // of its insides, by their names. jsdom has none of it, so the test
  // puts them there.
  it("is not misled by a form's own fields", () => {
    const names = ['attributes', 'childNodes', 'localName', 'namespaceURI', 'nodeType', 'shadowRoot', 'id'];
    const page = pageOf(`<label for="f">a</label><form id="f" role="form">${names.map((name) => `<input name="${name}">`).join('')}</form>`);
    const form = find(page, 'form');
    const plain = scrub(page.documentElement);
    for (const name of names) Object.defineProperty(form, name, { value: find(form, `[name="${name}"]`) });
    expect(scrub(page.documentElement)).toEqual(plain);
    expect(plain.lines).toContain('  <form id="id-1" role="form">');
    expect(plain.lines.filter((line) => line === '   <input/>')).toHaveLength(names.length);
  });
});
