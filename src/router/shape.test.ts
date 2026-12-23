// Line 2 of docs/modules/router.md: what may be asked.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { amount, type Check, flag, list, name, oneOf, orNothing, record, whole, words } from '@/router';
import type { Result } from '@/types';
import { openDoor } from './door';
import { openOwn, PAGE, refused, SAVE, SAVED, sellerPage, standIn } from './stand-ins.testing';

// Chrome carries a field named `__proto__` as one of the message's own.
const withProto = (message: object): unknown => JSON.parse(JSON.stringify(message).replace(/\}$/, ',"__proto__":{"a":1}}'));

describe('2. a message is one of the list, in its own shape', () => {
  let door: ReturnType<typeof openOwn>;
  beforeEach(() => {
    door = openOwn();
  });

  it.each([
    ['nothing', null],
    ['a text', 'note.save'],
    ['a number', 1],
    ['a list', [SAVE]],
    ['a record with no kind', { id: 'note-1' }],
    ['a kind that is a number', { ...SAVE, kind: 1 }],
    ['a kind that is a list of one kind', { ...SAVE, kind: ['note.save'] }],
    ['a kind that is not on the list', { ...SAVE, kind: 'note.lose' }],
    ['a kind named constructor', { kind: 'constructor' }],
    ['a kind named toString', { kind: 'toString' }],
    ['a kind named __proto__', { kind: '__proto__' }],
  ])('refuses %s, for its kind', async (_what, message) => {
    expect(await door.runtime.hand(message, PAGE)).toEqual([refused('kind')]);
    expect(door.handed()).toBe(0);
  });

  it.each([
    // What is undefined is left behind when Chrome carries the rest.
    ['a field missing', { ...SAVE, text: undefined }],
    ['a field more', { ...SAVE, more: 1 }],
    ['a field more, named __proto__', withProto(SAVE)],
    ['a field more, named constructor', { ...SAVE, constructor: 1 }],
    ['constructor in the place of a field', { ...SAVE, text: undefined, constructor: 1 }],
    ['__proto__ in the place of a field', withProto({ ...SAVE, text: undefined })],
    ['a field more, where its kind asks nothing', { kind: 'note.clear', more: 1 }],
    ['__proto__, where its kind asks nothing', withProto({ kind: 'note.clear' })],
    ['a field that its check does not let through', { ...SAVE, pinned: 'yes' }],
  ])('refuses %s, for its shape', async (_what, message) => {
    expect(await door.runtime.hand(message, PAGE)).toEqual([refused('shape')]);
    expect(door.handed()).toBe(0);
  });

  it('hands one that fits to its answerer once, as it came, and gives its answer', async () => {
    expect(await door.runtime.hand(SAVE, PAGE)).toEqual([SAVED]);
    expect(door.save.mock.calls).toEqual([[SAVE, 'page']]);
    expect(door.handed()).toBe(1);
  });

  it("gives the answerer's reason as it is", async () => {
    door.save.mockResolvedValueOnce({ ok: false, reason: { kind: 'full' } });
    expect(await door.runtime.hand(SAVE, PAGE)).toEqual([{ ok: false, reason: { kind: 'full' } }]);
  });
});

describe('2. each form lets through what it says, and no more', () => {
  // A form is tried through the door, on a list of one kind that asks
  // for one value.
  type One = { readonly 'one.try': { readonly ask: { readonly kind: 'one.try'; readonly value: unknown }; readonly answer: Result<null, never> } };

  const letsThrough = async (check: Check<unknown>, value: unknown): Promise<boolean> => {
    const { runtime } = standIn();
    const answer = vi.fn(() => Promise.resolve({ ok: true, value: null } as const));
    openDoor<One>({ 'one.try': { from: ['page'], asks: record({ value: check }), answer } }, sellerPage);
    const answers = await runtime.hand({ kind: 'one.try', value }, PAGE);
    const through = answer.mock.calls.length === 1;
    expect(answers).toEqual([through ? { ok: true, value: null } : refused('shape')]);
    return through;
  };

  const note = record({ id: name(4), on: flag });
  const FORMS: [string, Check<unknown>, unknown[], unknown[]][] = [
    ['flag', flag, [true, false], [null, 0, 1, 'true', [], {}]],
    ['whole', whole(-1, 3), [-1, 0, 3], [-2, 4, 1.5, '1', null, true, [1]]],
    ['amount', amount(0.5, 3), [0.5, 1.25, 3], [0.4, 3.1, NaN, Infinity, '1', null, [1]]],
    ['oneOf', oneOf('chat', 'video'), ['chat', 'video'], ['sound', '', 'Chat', 'constructor', 0, null, ['chat']]],
    ['name', name(5), ['a', 'aZ-_9', '12345'], ['', '123456', 'a b', 'a.b', 'é', 'a\n', 5, null, ['a']]],
    ['words', words(5), ['', 'a b', '<b>!?', 'a\nb'], ['123456', 5, null, ['a']]],
    ['orNothing', orNothing(whole(0, 3)), [null, 2], [4, 'null', false, '']],
    ['list', list(whole(0, 3), 2), [[], [1], [3, 0]], [[1, 2, 3], [4], [1, null], null, '12', { 0: 1, length: 1 }]],
    ['record', note, [{ id: 'a', on: true }], [{ id: 'a' }, {}, { id: 'a', on: true, more: 1 }, withProto({ id: 'a', on: true }), { id: 'a', on: null }, null, [], 'a']],
    ['a list of records', list(note, 2), [[{ id: 'a', on: true }]], [[{ id: 'a', on: 1 }], [{ id: 'a', on: true, more: 1 }]]],
  ];

  it.each(FORMS)('%s', async (_form, check, through, stopped) => {
    for (const value of through) expect([value, await letsThrough(check, value)]).toEqual([value, true]);
    for (const value of stopped) expect([value, await letsThrough(check, value)]).toEqual([value, false]);
  });

  it('a record with a field left out is not one with nothing in it', async () => {
    expect(await letsThrough(record({ id: orNothing(flag) }), {})).toBe(false);
    expect(await letsThrough(record({ id: orNothing(flag) }), { id: null })).toBe(true);
  });
});
