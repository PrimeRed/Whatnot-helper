// Reads the page into plain data, once: nothing else here touches it.
// In Chromium a form's own fields stand in, by their names, for what
// the form says of itself: `form.attributes` may be an `<input>`. So
// each thing is asked of the page's classes and not of the element.
const HTML = 'http://www.w3.org/1999/xhtml';

// The helper's own marks: `shell`'s on the root, `page-video`'s on the
// `video`, and any to come.
const MARK = 'data-whatnot-helper';

/** `own`: not of another namespace, whose names mean something else. */
export type Attribute = { readonly name: string; readonly value: string; readonly own: boolean };

export type ReadElement = {
  readonly kind: 'element';
  readonly name: string;
  readonly html: boolean;
  readonly attributes: readonly Attribute[];
  /** It has an open shadow root, whose inside is not read. */
  readonly shadow: boolean;
  /** Its inside. Of a frame, nothing is read. */
  readonly inside: readonly Read[];
};

export type Read = ReadElement | { readonly kind: 'text'; readonly text: string } | { readonly kind: 'other' };

/** An element with all inside it, less what is the helper's own. */
export function readElement(element: Element, own: ReadonlySet<Element>): ReadElement {
  const name = Reflect.get(Element.prototype, 'localName', element);
  const html = Reflect.get(Element.prototype, 'namespaceURI', element) === HTML;
  return {
    kind: 'element',
    name,
    html,
    attributes: attributesOf(element, html && name === 'video'),
    shadow: Reflect.get(Element.prototype, 'shadowRoot', element) !== null,
    inside: html && name === 'iframe' ? [] : insideOf(element, own),
  };
}

function insideOf(element: Element, own: ReadonlySet<Element>): Read[] {
  const inside: Read[] = [];
  for (const node of Reflect.get(Node.prototype, 'childNodes', element)) {
    if (isElement(node)) {
      if (!own.has(node)) inside.push(readElement(node, own));
    } else if (isText(node)) {
      inside.push({ kind: 'text', text: node.data });
    } else {
      inside.push({ kind: 'other' });
    }
  }
  return inside;
}

function attributesOf(element: Element, video: boolean): Attribute[] {
  const all = [...Reflect.get(Element.prototype, 'attributes', element)];
  const pages = all.filter(({ name }) => !name.startsWith(MARK));
  const marked = pages.length < all.length;
  return pages
    .filter(({ name }) => !(video && marked && name === 'popover'))
    .map(({ name, value, namespaceURI }) => ({ name, value, own: namespaceURI === null }));
}

const typeOf = (node: Node): number => Reflect.get(Node.prototype, 'nodeType', node);
const isElement = (node: Node): node is Element => typeOf(node) === Node.ELEMENT_NODE;
const isText = (node: Node): node is Text => typeOf(node) === Node.TEXT_NODE;
