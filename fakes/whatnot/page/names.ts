// The page's class names and ids. In the sources each goes by a word;
// on the page it is a name that means nothing, and `turnTo` changes
// them all to another set, the same in every run.

/** The attributes that point to ids. */
export const pointers = ['for', 'list', 'form', 'headers', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns', 'aria-activedescendant', 'aria-details', 'aria-errormessage'];

const own = '=';
/** The word for a name that came with a copy: the first set leaves it as it is. */
export const asItIs = (name: string) => `${own}${name}`;

let turn = 0;
// Each name of the set now worn, with the word it stands for.
let words = new Map<string, string>();
// Each rule of the style, with its selector as the source has it.
let rules: { readonly rule: CSSStyleRule; readonly source: string }[] = [];

/** The made-up name that a word goes by in the set now worn. */
export function nameFor(word: string): string {
  const name = turn === 0 && word.startsWith(own) ? word.slice(own.length) : `x${hash(`${String(turn)} ${word}`)}`;
  words.set(name, word);
  return name;
}

/** Eight signs or fewer from a text, always the same ones. */
export function hash(text: string): string {
  let sum = 0x811c9dc5;
  for (const sign of text) sum = Math.imul(sum ^ (sign.codePointAt(0) ?? 0), 0x01000193);
  sum = Math.imul(sum ^ (sum >>> 15), 0x2c1b3c6d);
  return ((sum ^ (sum >>> 13)) >>> 0).toString(36);
}

/** Has the page's style go by the names, as its elements do. */
export function dress(): void {
  const sheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')?.sheet;
  if (!sheet) throw new Error('The fake page came without its style.');
  rules = [...sheet.cssRules].filter((rule) => rule instanceof CSSStyleRule).map((rule) => ({ rule, source: rule.selectorText }));
  dressRules();
}

function dressRules(): void {
  for (const { rule, source } of rules) rule.selectorText = source.replace(/\.([a-z][a-z-]*)/g, (_, word: string) => `.${nameFor(word)}`);
}

/** Puts the page in another set of names. Its elements stay, and nothing else on them changes. */
export function turnTo(next: number): void {
  if (next === turn) return;
  const before = words;
  turn = next;
  words = new Map();
  // A name that is not the page's own, as the helper's, is let be.
  const renamed = (name: string) => {
    const word = before.get(name);
    return word === undefined ? name : nameFor(word);
  };
  for (const element of document.querySelectorAll('*')) {
    for (const name of [...element.classList]) element.classList.replace(name, renamed(name));
    if (element.id !== '') element.id = renamed(element.id);
    for (const pointer of pointers) {
      const ids = element.getAttribute(pointer);
      if (ids !== null) element.setAttribute(pointer, ids.split(' ').map(renamed).join(' '));
    }
  }
  dressRules();
}
