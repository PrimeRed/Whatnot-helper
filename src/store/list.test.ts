// @vitest-environment node
// Line 7 of docs/modules/store.md: the type check holds the list, run
// on this module's own face with a list of the tests' in the place of
// the project's.
import { describe, expect, it } from 'vitest';
import { ITEMS } from './items';
import { check } from './type-check.testing';

const VALUES = {
  'store.tidied': 'string',
  'note.draft': '{ text: string; at: number | null }',
  'note.side': "'left' | 'right'",
  'note.count': 'number',
};
const LINES = {
  'store.tidied': "{ version: 1, start: '', open: false }",
  'note.draft': "{ version: 2, start: { text: '', at: null }, renew: (kept) => (typeof kept === 'string' ? { text: kept, at: null } : null), open: false }",
  'note.side': "{ version: 1, start: 'left', open: true, savedBy: ['page', 'own'], check: oneOf('left', 'right') }",
  'note.count': '{ version: 1, start: 0, open: true, savedBy: [] }',
};
const READ = { item: "'note.side' | 'note.count'", answers: "'left' | 'right' | number" };
const SAVE = "{ 'note.side': 'left' | 'right' | null }";

const written = (fields: Record<string, string>, end: string) =>
  Object.entries(fields).map(([name, one]) => `  '${name}': ${one}${end}`).join('\n');

type Change = { values?: Record<string, string>; lines?: Record<string, string>; read?: Partial<typeof READ>; save?: string; piece?: string };
const refused = ({ values, lines, read, save = SAVE, piece }: Change = {}) => {
  const { item, answers } = { ...READ, ...read };
  const reasons = "reasons: { kind: 'denied' } | { kind: 'failed' }";
  return check({
    items: `
      import { oneOf, words } from '@/router';
      import type { Secret } from '@/types';
      import type { ListOf, ValuesOf } from './list';
      export type Used = [Secret, typeof oneOf, typeof words];
      export type Values = ValuesOf<{\n${written({ ...VALUES, ...values }, ';')}\n}>;
      export const ITEMS = {\n${written({ ...LINES, ...lines }, ',')}\n} satisfies ListOf<Values>;
    `,
    kinds: `
      'store.read': { asks: { item: ${item} }; answers: ${answers}; ${reasons} };
      'store.save': { asks: ${save}; answers: null; ${reasons} };
    `,
    ...(piece !== undefined && { piece }),
  });
};
/** What is refused, each once. */
const kindsOf = (change: Change) => [...new Set(refused(change))];

describe('7. the type check holds the list', () => {
  it('takes a list with an inside item and open ones, each fitting', () => {
    expect(refused()).toEqual([]);
  });

  it('takes a list with no open item, and two kinds that name none', () => {
    const inside = "{ version: 1, start: 'left', open: false }";
    expect(refused({
      lines: { 'note.side': inside, 'note.count': '{ version: 1, start: 0, open: false }' },
      read: { item: 'never', answers: 'never' },
      save: 'null',
    })).toEqual([]);
  });

  it.each([
    ['a function', '() => void'],
    ['a function deep inside', '{ on: () => void }'],
    ['a sealed secret', 'Secret'],
    ['a sealed secret deep inside', '{ token: Secret }[]'],
    ['nothing', 'null'],
    ['a value that may be nothing', 'string | null'],
    ['a value that may be missing', 'string | undefined'],
  ])('refuses %s for a value', (_what, value) => {
    expect(refused({ values: { 'note.draft': value } })).toContain('items 2344');
  });

  it('refuses a name with no module in it', () => {
    expect(refused({ values: { draft: 'string' }, lines: { draft: "{ version: 1, start: '', open: false }" } })).toEqual(['items 2344']);
  });

  it.each([
    ['a start of another shape', { 'store.tidied': '{ version: 1, start: 0, open: false }' }],
    ['a start with a field left out', { 'note.draft': "{ version: 1, start: { text: '' }, open: false }" }],
    ['a renew of another shape', { 'store.tidied': "{ version: 2, start: '', renew: () => 0, open: false }" }],
    ['no word on who reaches it', { 'store.tidied': "{ version: 1, start: '' }" }],
    ['no word on who may save it', { 'note.count': '{ version: 1, start: 0, open: true }' }],
    ['a saver who is no asker', { 'note.side': "{ version: 1, start: 'left', open: true, savedBy: ['chat'], check: oneOf('left', 'right') }" }],
    ['no check where someone outside may save', { 'note.side': "{ version: 1, start: 'left', open: true, savedBy: ['own'] }" }],
    ['a check wider than its value', { 'note.side': "{ version: 1, start: 'left', open: true, savedBy: ['own'], check: words(9) }" }],
    ['a check with a name more', { 'note.side': "{ version: 1, start: 'left', open: true, savedBy: ['own'], check: oneOf('left', 'right', 'top') }" }],
  ])('refuses a line with %s', (_what, lines) => {
    expect(kindsOf({ lines }).filter((one) => /^items (1360|2322|2741)$/.test(one))).toHaveLength(1);
  });

  it('refuses a line left out, and one for no item', () => {
    expect(refused({ values: { 'note.more': 'string' } })).toContain('items 1360');
    expect(refused({ lines: { 'note.more': "{ version: 1, start: '', open: false }" } })).toContain('items 2353');
  });
});

describe('7. the type check holds the open items to the two kinds', () => {
  it.each([
    ['store.read leaves out an open item', { read: { item: "'note.side'" } }],
    ['store.read names an item that is inside', { read: { item: "'note.side' | 'note.count' | 'note.draft'" } }],
    ["store.read leaves out an open item's value", { read: { answers: "'left' | 'right'" } }],
    ['store.save leaves out an item saved outside', { save: 'null' }],
    ['store.save names an item that nobody outside may save', { save: "{ 'note.side': 'left' | 'right' | null; 'note.count': number | null }" }],
    ['store.save has a wider value', { save: "{ 'note.side': string | null }" }],
    ['store.save has a narrower value', { save: "{ 'note.side': 'left' | null }" }],
    ['store.save has no place for nothing', { save: "{ 'note.side': 'left' | 'right' }" }],
  ])('refuses the list where %s', (_where, change) => {
    expect(kindsOf(change)).toEqual(['index 2322']);
  });
});

describe('7. the type check holds each call to its item', () => {
  const calling = (code: string) => refused({ piece: `
    import { askRead, askSave, read, save } from '@/store';
    export const used = [askRead, askSave, read, save];
    ${code}
  ` });

  it('takes a call that fits, and gives that item\'s value', () => {
    expect(calling(`
      export async function all(): Promise<'left' | 'right' | null> {
        await save('note.draft', { text: 'a', at: 1 });
        await askSave('note.side', 'right');
        const draft = await read('note.draft');
        if (draft.ok && draft.value.at === 1) return null;
        const count = await askRead('note.count');
        if (count.ok && count.value > 1) return null;
        const side = await askRead('note.side');
        return side.ok ? side.value : null;
      }
    `)).toEqual([]);
  });

  it.each([
    ["a save with another item's value", "save('note.count', 'left')"],
    ["an askSave with another item's value", "askSave('note.side', 1)"],
    ['a save of nothing', "save('note.count', null)"],
    ['a read of a name not on the list', "read('nobody.listed')"],
    ['an askRead of an inside item', "askRead('note.draft')"],
    ['an askSave of an inside item', "askSave('note.draft', { text: '', at: null })"],
    ['an askSave of an item nobody outside may save', "askSave('note.count', 1)"],
  ])('refuses %s', (_what, call) => {
    expect(calling(`export const answer = ${call};`)).toEqual(['piece 2345']);
  });
});

describe("the project's own list", () => {
  it.each(Object.entries(ITEMS))('has a whole version from 1 for %s', (_item, { version }) => {
    expect(Number.isInteger(version) && version >= 1).toBe(true);
  });
});
