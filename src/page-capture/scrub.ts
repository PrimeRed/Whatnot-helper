// The scrubber: the page's tree again, put together from the helper's
// own lists. Nothing that the page wrote reaches a copy but the names
// of its elements (D12).
import { isClean } from './clean';
import { type Fate, fateOf } from './fate';
import { ADDRESSES, FLAGS, KEPT, LABELS, MADE_UP_ADDRESS, NEVER_CLOSED, SMALL_NUMBERS } from './lists';
import { kindOf } from './made-up';
import { pointersOf } from './pointers';
import { type Attribute, type ReadElement, readElement } from './read';

/** What was taken out, by its kind. */
export type Took = {
  texts: number;
  addresses: number;
  scripts: number;
  pictures: number;
  ids: number;
  others: number;
  /** Frames and shadow roots, whose inside was not read. */
  unread: number;
};

/** Lines of markup, well formed as XML: a thing to a line, a space for each level of depth. */
export type Copy = { lines: readonly string[]; took: Took };

/** Copies an element with all inside it, less the elements of the helper's `own`. It changes nothing. */
export function scrub(root: Element, own: readonly Element[] = []): Copy {
  const lines: string[] = [];
  const took: Took = { texts: 0, addresses: 0, scripts: 0, pictures: 0, ids: 0, others: 0, unread: 0 };
  const left = new Set(own);
  if (left.has(root)) return { lines, took };

  const read = readElement(root, left);
  const pointers = pointersOf(read);

  const madeUp = (text: string): string => {
    took.texts += 1;
    return `${kindOf(text)} ${String(took.texts)}`;
  };

  /** What the copy has in an attribute's place, or nothing where it is left out. */
  const valueOf = (element: ReadElement, attribute: Attribute): string | undefined => {
    const { name, value, own: plain } = attribute;
    if (!plain) return undefined;
    if (name === 'id') return pointers.idOf(element);
    if (name === 'href') return isLink(element) ? MADE_UP_ADDRESS : undefined;
    if (FLAGS.has(name)) return '';
    if (LABELS.has(name)) return value.trim() === '' ? '' : madeUp(value);
    if (SMALL_NUMBERS.has(name)) return /^-?\d{1,3}$/.exec(value.trim())?.[0];
    return keptWords(name, value) ?? pointers.follow(element, attribute);
  };

  const write = (element: ReadElement, depth: number, above?: Fate): void => {
    const fate = fateOf(element, above);
    countElement(took, element, fate);
    let opening = nameOf(element);
    for (const attribute of element.attributes) {
      const value = fate === 'out' ? undefined : valueOf(element, attribute);
      const kind = kindOfAttribute(attribute.name);
      if (kind !== 'others' || value === undefined) took[kind] += 1;
      if (value !== undefined) opening += ` ${attribute.name}="${value}"`;
    }

    const indent = ' '.repeat(depth);
    const at = lines.length;
    if (fate !== 'out') lines.push(`${indent}<${opening}>`);
    const start = lines.length;
    for (const part of element.inside) {
      if (part.kind === 'element') write(part, depth + 1, fate);
      else if (part.kind === 'other') took.others += 1;
      else if (fate === 'whole' && part.text.trim() !== '') lines.push(`${indent} ${madeUp(part.text)}`);
    }
    if (fate === 'out') return;
    if (lines.length > start) lines.push(`${indent}</${nameOf(element)}>`);
    else lines[at] = `${indent}<${opening}${element.html && NEVER_CLOSED.has(element.name) ? '/>' : `></${nameOf(element)}>`}`;
  };

  write(read, 0);
  return { lines, took };
}

const isLink = ({ html, name }: ReadElement): boolean => html && (name === 'a' || name === 'area');

/** An element's name, where it is plain and the check of a saved copy lets it pass. */
function nameOf({ name }: ReadElement): string {
  return /^[a-z][a-z0-9-]{0,29}$/.test(name) && isClean(`<${name}>`) ? name : 'unknown';
}

/** The words of a value that are on the attribute's own list, each once. */
function keptWords(name: string, value: string): string | undefined {
  const list = KEPT.get(name);
  if (!list) return undefined;
  const kept = new Set(value.trim().toLowerCase().split(/\s+/).filter((word) => list.has(word)));
  return kept.size > 0 ? [...kept].join(' ') : undefined;
}

function kindOfAttribute(name: string): 'ids' | 'addresses' | 'scripts' | 'others' {
  if (name === 'id') return 'ids';
  if (ADDRESSES.has(name)) return 'addresses';
  return name.startsWith('on') ? 'scripts' : 'others';
}

function countElement(took: Took, { name, html, shadow }: ReadElement, fate: Fate): void {
  if (shadow) took.unread += 1;
  if (html && name === 'iframe') took.unread += 1;
  else if (name === 'script') took.scripts += 1;
  else if (fate === 'alone') took.pictures += 1;
  else if (fate === 'out') took.others += 1;
}
