// @vitest-environment node
// The acceptance lines of docs/modules/types.md, each on small pieces
// of code that the type check takes or refuses. The errors, by code:
//   2322  a value does not fit the type asked for
//   2339  there is no such field on every form of the type
//   2344  a type does not fit what the type it is handed to asks for
//   2353  a field that the type does not have
//   2366  a function can end without giving a value back
//   2678  a case that the switch can never meet
//   2559, 2739, 2740, 2741  a value shares no field with the type asked
//         for, or lacks one or more that it needs
import { describe, expect, it } from 'vitest';
import { check, checkFace, namesIn } from './type-check.testing';

// Which of these a misfit gets hangs on the fields of the type asked for.
const MISFITS = [2322, 2559, 2739, 2740, 2741];

const codes = (code: string): number[] => check(code).map((refusal) => refusal.code);

describe('1. a result is an answer or a reason', () => {
  const result = `
    import type * as T from '@/types';
    declare const result: T.Result<string, { kind: 'closed' }>;
  `;

  it('refuses the answer read before the check', () => {
    expect(check(`${result}
      export const answer = result.value;
    `)).toEqual([{ code: 2339, line: 'export const answer = result.value;' }]);
  });

  it('refuses the reason of a success', () => {
    expect(check(`${result}
      export const why = result.ok ? result.reason : null;
    `)).toEqual([{ code: 2339, line: 'export const why = result.ok ? result.reason : null;' }]);
  });

  it('takes code that checks first', () => {
    expect(codes(`${result}
      export const text: string = result.ok ? result.value : result.reason.kind;
    `)).toEqual([]);
  });
});

describe('2. the messages are one closed list', () => {
  const kinds = [...namesIn('AskKind'), ...namesIn('TellKind')];

  // The first line keeps the error the same when no case is left.
  const answering = (cases: readonly string[]) => `
    import type * as T from '@/types';
    export function order(message: T.Message, early: boolean): number {
      if (early) return -1;
      switch (message.kind) {
        ${cases.map((kind, at) => `case '${kind}': return ${String(at)};`).join('\n        ')}
      }
    }
  `;

  it('has a kind on it', () => {
    expect(kinds).not.toEqual([]);
  });

  it('takes a switch that names every kind', () => {
    expect(codes(answering(kinds))).toEqual([]);
  });

  it.each(kinds)('refuses a switch that leaves out %s', (left) => {
    expect(codes(answering(kinds.filter((kind) => kind !== left)))).toEqual([2366]);
  });

  it('refuses a switch that names a kind not on the list', () => {
    expect(check(answering([...kinds, 'nobody.listed']))).toEqual([
      { code: 2678, line: `case 'nobody.listed': return ${String(kinds.length)};` },
    ]);
  });
});

describe('3. a message has no place for a secret', () => {
  const secret = `
    import type * as T from '@/types';
    declare const sealed: T.Secret;
  `;

  // One piece holds a line for each kind. Gives the error of each
  // line, and 0 for a line that the type check takes.
  const errorsOfEach = (kinds: readonly string[], line: (kind: string) => string) => {
    const lines = kinds.map((kind, at) => `export const each${String(at)}: ${line(kind)};`);
    const refused = check([secret, ...lines].join('\n'));
    return lines.map((one) => refused.find((refusal) => refusal.line === one)?.code ?? 0);
  };

  it('refuses a secret in each ask on the list', () => {
    const errors = errorsOfEach(namesIn('AskKind'), (kind) => `T.Ask<'${kind}'> = { kind: '${kind}', sealed }`);
    expect(new Set(errors)).toEqual(new Set([2353]));
  });

  // With no tell on the list yet, nothing at all fits one.
  it('refuses a secret in each tell on the list', () => {
    const errors = errorsOfEach(namesIn('TellKind'), (kind) => `T.Tell<'${kind}'> = { kind: '${kind}', sealed }`);
    expect(errors.filter((code) => code !== 2353)).toEqual([]);
    expect(codes(`${secret} export const tell: T.Tell = { kind: 'nobody.listed', sealed };`)).toHaveLength(1);
  });

  it('refuses a secret as the answer to each ask on the list', () => {
    const errors = errorsOfEach(namesIn('AskKind'), (kind) => `T.Answer<'${kind}'> = { ok: true, value: sealed }`);
    expect(errors.filter((code) => !MISFITS.includes(code))).toEqual([]);
  });

  it('refuses a secret as the reason of each ask on the list', () => {
    const errors = errorsOfEach(namesIn('AskKind'), (kind) => `T.Answer<'${kind}'> = { ok: false, reason: sealed }`);
    expect(errors.filter((code) => !MISFITS.includes(code))).toEqual([]);
  });

  it('refuses a secret among the facts of a reason', () => {
    expect(codes(`${secret} export const reason: T.Reason = { kind: 'closed', sealed };`)).toEqual([2322]);
  });

  it('refuses a secret as text, and a text as a secret', () => {
    expect(codes(`${secret} export const text: string = sealed;`)).toEqual([2322]);
    expect(codes(`${secret} export const forged: T.Secret = 'text';`)).toEqual([2322]);
  });

  it('takes every message and answer on the list as plain data, and refuses a secret as that', () => {
    expect(codes(`${secret}
      declare const crossing: T.Message | { [K in T.AskKind]: T.Answer<K> }[T.AskKind];
      export const plain: T.Wire = crossing;
    `)).toEqual([]);
    expect(codes(`${secret} export const plain: T.Wire = sealed;`)).toEqual([2322]);
    expect(codes(`${secret} export const plain: T.Wire = [{ deep: sealed }];`)).toEqual([2322]);
  });

  // The kind is put on the list as it stands in index.ts.
  const listing = (list: 'AskList' | 'TellList', entry: string) =>
    new Set(checkFace((text) => text.replace(`= ${list}<`, `= ${list}<{ 'nobody.listed': ${entry} } & `)).map((refusal) => refusal.code));

  it('takes a new kind of plain data on the list', () => {
    expect(listing('AskList', "{ asks: { text: string; many: number[] }; answers: { on: boolean }; reasons: { kind: 'closed'; count: number } }")).toEqual(new Set());
    expect(listing('TellList', '{ text: string }')).toEqual(new Set());
  });

  it.each([
    ['asks', 'AskList', '{ asks: { token: Secret }; answers: null; reasons: never }'],
    ['answers', 'AskList', '{ asks: { on: boolean }; answers: { tokens: Secret[] }; reasons: never }'],
    ['gives as a reason', 'AskList', "{ asks: { on: boolean }; answers: null; reasons: { kind: 'closed'; token: Secret } }"],
    ['tells', 'TellList', '{ token: Secret }'],
  ] as const)('refuses a new kind with a secret in what it %s', (_what, list, entry) => {
    expect(listing(list, entry)).toEqual(new Set([2344]));
  });
});

describe('4. a reason has no place for free text', () => {
  const reason = `
    import type * as T from '@/types';
    declare const text: string;
  `;

  it('takes a kind, a number and a name from a closed list', () => {
    expect(codes(`${reason}
      type Missing = { kind: 'missing'; count: number; part: 'chat' | 'video' };
      export const result: T.Result<null, Missing> = { ok: false, reason: { kind: 'missing', count: 2, part: 'chat' } };
      export const any: T.Reason = result.reason;
    `)).toEqual([]);
  });

  it.each([
    ['a text', 'text'],
    ['a text built on the spot', '`it failed: ${text}`'],
  ])('refuses a reason made with %s in it', (_what, made) => {
    expect(codes(`${reason} export const any: T.Reason = { kind: 'missing', note: ${made} };`)).toEqual([2322]);
    expect(codes(`${reason} export const any: T.Reason = { kind: ${made} };`)).toEqual([2322]);
    expect(codes(`${reason}
      export const one: T.Result<null, { kind: 'missing'; part: 'chat' }> = { ok: false, reason: { kind: 'missing', part: ${made} } };
    `)).toEqual([2322]);
  });

  it('refuses a result that names a reason with free text', () => {
    expect(codes(`${reason} export type Loose = T.Result<null, { kind: 'missing'; note: string }>;`)).toEqual([2344]);
  });
});

describe("5. an event has no place for a piece of Whatnot's page", () => {
  const event = (data: string) => codes(`
    import type * as T from '@/types';
    export type Seen = T.PageEvent<'came', ${data}>;
  `);

  it('takes text, numbers and names', () => {
    expect(event("{ line: string; at: number; who: 'buyer' | 'seller'; all: readonly { text: string }[] }")).toEqual([]);
  });

  it.each([
    ['an element', '{ row: Element }'],
    ['a list of elements', '{ rows: HTMLElement[] }'],
    ['an element for its data', 'Element'],
    ['a function', '{ press: () => void }'],
  ])('refuses %s', (_what, data) => {
    expect(event(data)).toEqual([2344]);
  });

  it('refuses a kind that is any text', () => {
    expect(codes(`
      import type * as T from '@/types';
      export type Seen = T.PageEvent<string, { line: string }>;
    `)).toEqual([2344]);
  });
});

describe('6. it holds no behaviour', () => {
  it('gives nothing at run time', async () => {
    expect(Object.keys(await import('@/types'))).toEqual([]);
  });
});
