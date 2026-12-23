// Line 4 of docs/modules/page-capture.md: nothing that the page wrote
// reaches a copy but the names of its elements.
import { describe, expect, it } from 'vitest';
import { scrub } from '@/page-capture';
import { bodyOf, copyOf, find, pageOf } from './stand-ins.testing';

// One structure. Only what stands in the holes differs.
const page = (own: string, price: string, time: string, count: string) => `
  <!-- ${own} --><script src="/${own}.js">${own}()</script><style>.${own} {}</style>
  <main class="${own}" id="${own}-main" data-${own}="${own}" style="--${own}: 1" onclick="${own}()">
    <h1 title="${own}">${own}</h1><img src="/${own}.png" alt="${own}"><svg class="${own}"><path d="${own}"></path></svg>
    <label for="${own}-field">${own}</label><input id="${own}-field" placeholder="${own}" value="${price}">
    <a href="https://${own}.example/">${own}</a><b>${price}</b><i>${time}</i><u aria-valuenow="${count}">${count}</u>
    <iframe src="/${own}" title="${own}"></iframe><p role="${own}" type="${own}" tabindex="${own}">${own} ${own}</p>
  </main>`;

describe('4. nothing that the page wrote reaches a copy', () => {
  it('two pages of one structure give the same lines and counts', () => {
    const [one, other] = [copyOf(page('zenith', '$25', '0:27', '132')), copyOf(page('omega-of-rolf', '1.204,50 €', '1:02:33', '1.2K'))];
    expect(one).toEqual(other);
    expect(one.lines.length).toBeGreaterThan(20);
  });

  it.each(['banana', 'data-role', 'aria-banana', 'constructor', '__proto__', 'tostring', 'xmlns', 'xml:lang', 'part', 'slot', 'name', 'content', 'srcdoc', 'autofocus', 'é'])(
    'leaves out the attribute %s, which is on no list',
    (name) => {
      const copy = copyOf(`<p ${name}="true"></p>`);
      expect(copy.lines).toContain('  <p></p>');
      expect(copy.took.others).toBe(1);
    },
  );

  it('leaves out an attribute of another namespace, though its name is on a list', () => {
    const made = pageOf('<p title="a"></p>');
    find(made, 'p').setAttributeNS('urn:other', 'title', 'b');
    find(made, 'p').setAttributeNS('urn:other', 'role', 'img');
    const copy = scrub(made.documentElement);
    expect(copy.lines).toContain('  <p title="Text 1"></p>');
    expect(copy.took.others).toBe(2);
  });

  it.each(['x-é', 'x_row', 'x.row', 'x:row', `x-${'a'.repeat(29)}`, 'script-x', 'sk-live-chat-message-row', 'a-sk-live-chat-message-row'])(
    'writes the element %s as `unknown`',
    (name) => {
      expect(bodyOf(`<${name}>a</${name}>`)).toEqual(['<unknown>', 'Text 1', '</unknown>']);
    },
  );

  it('writes an element whose name has a capital as `unknown`', () => {
    const made = pageOf('');
    made.body.append(made.createElementNS('http://www.w3.org/1999/xhtml', 'Script'));
    expect(scrub(made.documentElement).lines).toContain('  <unknown></unknown>');
  });

  it.each(['x-row', `x-${'a'.repeat(28)}`, 'h1', 'sk-row'])('keeps the plain name %s', (name) => {
    expect(bodyOf(`<${name}></${name}>`)).toEqual([`<${name}></${name}>`]);
  });

  it('has nothing but ASCII in its lines', () => {
    const copy = copyOf('<p title="é €" role="ïmg" é="é">é 日本 😀</p><b>25 €</b><x-é>é</x-é><i id="é"></i><label for="é">‮</label>');
    // Each character from the space to the tilde.
    expect(copy.lines.join('')).toMatch(/^[ -~]+$/);
  });
});
