// The four things that the project's check of a saved copy refuses.
// They are `cleanCapture`'s, in tools/checks/rules.mjs, which nothing
// in src/ may import: a change there is made here too.
const SCRIPT = /<script\b/i;
const ADDRESS = /\b(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/gi;
const MADE_UP_ADDRESS = /\/\/example\.invalid$/i;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const TOKEN = /\b(wn_[a-z_]*tk_\w+|sk-[\w-]{16,}|eyJ[\w-]{10,}\.[\w-]{10,}|[A-Za-z0-9+/_-]{40,})/;

/** Whether the project's check would find nothing in a text. */
export function isClean(text: string): boolean {
  if (SCRIPT.test(text) || EMAIL.test(text) || TOKEN.test(text)) return false;
  return (text.match(ADDRESS) ?? []).every((address) => MADE_UP_ADDRESS.test(address));
}
