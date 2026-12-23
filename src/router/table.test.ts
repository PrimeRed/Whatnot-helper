// @vitest-environment node
// Line 8 of docs/modules/router.md, on small pieces of code that the
// type check takes or refuses. The errors, by code:
//   2322  a value does not fit the type asked for
//   2345  the same, of what a function is handed
//   2353  a field that the type does not have
//   2366  a function can end without giving a value back
//   2739, 2741  a value lacks one or more fields that it needs
import { describe, expect, it } from 'vitest';
import { askKinds, check } from './type-check.testing';

const START = `
  import { ask, flag, name, oneOf, open, orNothing, record, whole, words } from '@/router';
  import type * as R from '@/router';
  import type * as T from '@/types';
  import type { TableOf } from './list';
  import { askDoor } from './way';
  type Own = {
    'note.save': {
      ask: { kind: 'note.save'; id: string; part: 'chat' | 'video'; count: number };
      answer: T.Result<number, { kind: 'full' }>;
    };
    'note.clear': { ask: { kind: 'note.clear' }; answer: T.Result<null, { kind: 'gone' }> };
  };
`;
const codes = (code: string): number[] => check(`${START}\nexport const used = [ask, flag, name, oneOf, open, orNothing, record, whole, words, askDoor];\n${code}`)
  // The names that a piece does not use are no part of the question.
  .filter((one) => one !== 6133 && one !== 6196);

const CLEAR = "'note.clear': { from: ['page'], asks: record({}), answer: async () => ({ ok: true, value: null }) }";
const FIELDS = "id: name(9), part: oneOf('chat', 'video'), count: whole(0, 9)";
const save = (asks: string, answer = "async (ask) => ask.count > 1 ? { ok: true, value: ask.count } : { ok: false, reason: { kind: 'full' } }") =>
  `'note.save': { from: ['page', 'own'], asks: ${asks}, answer: ${answer} }`;
const table = (...entries: string[]) => codes(`export const table: TableOf<Own> = { ${entries.join(', ')} };`);

describe('8. the type check holds a table to the list', () => {
  it('takes a table with a fitting entry for every kind', () => {
    expect(table(save(`record({ ${FIELDS} })`), CLEAR)).toEqual([]);
  });

  it('refuses a kind left out', () => {
    expect(table(CLEAR)).toEqual([2741]);
  });

  it('refuses a kind that is not listed', () => {
    expect(table(save(`record({ ${FIELDS} })`), CLEAR, CLEAR.replace('note.clear', 'nobody.listed'))).toEqual([2353]);
  });

  it('refuses an entry that does not say who may ask', () => {
    expect(table(save(`record({ ${FIELDS} })`), CLEAR.replace("from: ['page'], ", ''))).toEqual([2741]);
  });

  it.each([
    ['misses a field', "record({ id: name(9), part: oneOf('chat', 'video') })"],
    ['takes a wider form than its kind', 'record({ id: name(9), part: words(9), count: whole(0, 9) })'],
    ['takes a name more than its kind', "record({ id: name(9), part: oneOf('chat', 'video', 'sound'), count: whole(0, 9) })"],
    ['lets nothing through where something is asked', "record({ id: orNothing(name(9)), part: oneOf('chat', 'video'), count: whole(0, 9) })"],
  ])('refuses a check that %s', (_what, asks) => {
    expect(table(save(asks), CLEAR)).toHaveLength(1);
    // The same of a check made beforehand, with nothing to lean on.
    expect(codes(`const asks = ${asks}; export const table: TableOf<Own> = { ${save('asks')}, ${CLEAR} };`)).toEqual([2322]);
  });

  it.each([
    ['an answer', 'async () => ({ ok: true, value: null })'],
    ['a reason', "async () => ({ ok: false, reason: { kind: 'gone' } })"],
  ])("refuses an answerer that gives another kind's: %s", (_what, answer) => {
    expect(table(save(`record({ ${FIELDS} })`, answer), CLEAR)).toEqual([2322]);
  });

  it.each([
    ['a function', '(value: unknown): value is Omit<T.Ask, "kind"> => value !== null'],
    ['an empty record', '{}'],
  ])('refuses a check the forms did not make: %s', (_what, asks) => {
    expect(table(save(`record({ ${FIELDS} })`), CLEAR.replace('record({})', asks))).toHaveLength(1);
  });
});

describe('8. the type check holds an ask to the list', () => {
  const asks = (message: string) => codes(`export const answer = askDoor<Own, 'note.save'>(${message});`);

  it('takes an ask of a listed kind', () => {
    expect(asks("{ kind: 'note.save', id: 'a', part: 'chat', count: 1 }")).toEqual([]);
  });

  it.each([
    ['a kind not listed', "{ kind: 'nobody.listed', id: 'a', part: 'chat', count: 1 }", 2322],
    ['a field its kind does not have', "{ kind: 'note.save', id: 'a', part: 'chat', count: 1, more: 1 }", 2353],
    ['a field left out', "{ kind: 'note.save', id: 'a', part: 'chat' }", 2345],
  ])('refuses %s', (_what, message, code) => {
    expect(asks(message)).toEqual([code]);
  });

  const order = (...cases: string[]) => codes(`
    export async function order(): Promise<number> {
      const answer = await askDoor<Own, 'note.save'>({ kind: 'note.save', id: 'a', part: 'chat', count: 1 });
      if (answer.ok) return answer.value;
      switch (answer.reason.kind) {
        ${cases.map((kind, at) => `case '${kind}': return ${String(at)};`).join('\n')}
      }
    }
  `);

  it('takes a switch over every reason', () => {
    expect(order('full', 'refused', 'unanswered')).toEqual([]);
  });

  it.each([
    ['refused', ['full', 'unanswered']],
    ['unanswered', ['full', 'refused']],
  ])('refuses a switch with %s left out', (_left, cases) => {
    expect(order(...cases)).toEqual([2366]);
  });
});

describe('8. what the module gives out takes the list in types, and no other', () => {
  const kinds = askKinds();
  const opening = (listed: readonly string[]) => codes(`
    declare const entries: { [K in T.AskKind]: R.Entry<K> };
    declare const more: R.Entry<T.AskKind>;
    export const close: R.Close = open({
      ${listed.map((kind) => `'${kind}': ${kinds.includes(kind) ? `entries['${kind}']` : 'more'},`).join('\n')}
    }, (address: URL) => address.pathname === '/');
  `);

  it('has a kind to be tried on', () => {
    expect(kinds).not.toEqual([]);
  });

  it('opens on a table of every kind on the list', () => {
    expect(opening(kinds)).toEqual([]);
  });

  it.each(kinds)('does not open with %s left out', (left) => {
    expect(opening(kinds.filter((kind) => kind !== left))).toEqual([2345]);
  });

  it('does not open with a kind that is not on the list', () => {
    expect(opening([...kinds, 'nobody.listed'])).toEqual([2353]);
  });

  it('asks every kind on the list, and gives that kind\'s answer', () => {
    expect(codes(`
      declare const asks: { [K in T.AskKind]: T.Ask<K> };
      ${kinds.map((kind, at) => `export const answer${String(at)}: Promise<R.Asked<'${kind}'>> = ask(asks['${kind}']);`).join('\n')}
    `)).toEqual([]);
  });

  it('does not ask a kind that is not on the list, or with a field more', () => {
    expect(codes("export const answer = ask({ kind: 'nobody.listed' });")).toEqual([2322]);
    expect(codes(`export const answer = ask({ kind: '${kinds[0] ?? ''}', nobodyAsks: 1 });`)).toEqual([2353]);
  });
});
