// Lines 2 and 3 of docs/modules/store.md: the area is closed to the
// page's script before it is touched, and it is the only one.
import { beforeEach, describe, expect, it } from 'vitest';
import { askRead, askSave } from './asking';
import { DONE, FAILED, FAULT, gives, NOW, OWN, type Own, standIn, wake } from './stand-ins.testing';

let chrome: ReturnType<typeof standIn>;
beforeEach(() => {
  chrome = standIn();
});

type Awake = Awaited<ReturnType<typeof wake>>;
const WAYS = [
  ['shut', (awake: Awake) => awake.shut()],
  ['read', (awake: Awake) => awake.read('note.size')],
  ['save', (awake: Awake) => awake.save('note.size', 40)],
] as const;

describe("2. the page's script cannot read the storage itself", () => {
  it('asks Chrome to close the area to all but trusted parts', async () => {
    await (await wake()).shut();
    expect(chrome.calls[0]).toBe('setAccessLevel');
    expect(chrome.local.setAccessLevel.mock.calls).toEqual([[{ accessLevel: 'TRUSTED_CONTEXTS' }]]);
  });

  it.each(WAYS)('waits in a %s until Chrome has agreed', async (_name, way) => {
    const awake = await wake();
    let agree: () => void = () => undefined;
    chrome.local.setAccessLevel.mockImplementationOnce(() => new Promise((done) => { agree = done; }));
    const answer = way(awake);
    await new Promise((done) => setImmediate(done));
    expect(chrome.calls).toEqual(['setAccessLevel']);
    agree();
    expect(await answer).toMatchObject({ ok: true });
    expect(chrome.calls.length).toBeGreaterThan(1);
  });

  it('does not ask again once Chrome has agreed, and asks in each waking', async () => {
    const awake = await wake();
    await awake.shut();
    await Promise.all([awake.read('note.size'), awake.save('note.size', 40)]);
    await awake.shut();
    expect(chrome.local.setAccessLevel).toHaveBeenCalledTimes(1);
    await (await wake()).read('note.size');
    expect(chrome.local.setAccessLevel).toHaveBeenCalledTimes(2);
  });

  it.each(WAYS)('gives failed from a %s where Chrome refuses, and touches nothing', async (_name, way) => {
    const awake = await wake();
    chrome.local.setAccessLevel.mockRejectedValueOnce(FAULT);
    expect(await way(awake)).toEqual(FAILED);
    chrome.local.setAccessLevel.mockImplementationOnce(() => { throw FAULT; });
    expect(await way(awake)).toEqual(FAILED);
    expect(chrome.calls).toEqual(['setAccessLevel', 'setAccessLevel']);
    expect(await chrome.held()).toEqual({});
  });

  it('asks again after a refusal, and goes on once Chrome agrees', async () => {
    const awake = await wake();
    chrome.local.setAccessLevel.mockRejectedValueOnce(FAULT);
    expect(await awake.shut()).toEqual(FAILED);
    expect(await awake.read('note.size')).toEqual(gives(12));
    expect(chrome.calls).toEqual(['setAccessLevel', 'setAccessLevel', 'get']);
  });

  it('sends one ask from outside, and calls nothing of the storage', async () => {
    chrome.sendMessage.mockResolvedValue(DONE);
    await askRead<Own, 'note.size'>('note.size');
    expect(chrome.sendMessage).toHaveBeenCalledTimes(1);
    await askSave<Own, 'note.size'>(OWN, 'note.size', 40);
    expect(chrome.sendMessage).toHaveBeenCalledTimes(2);
    expect(chrome.calls).toEqual([]);
  });
});

describe('3. nothing is synced to a Google account', () => {
  // That no other area is touched is held after every test here, by
  // the stand-ins.
  it('keeps all that was saved in the local area', async () => {
    await chrome.lay({ 'item:note.gone': { version: 1, value: 'old' } });
    const awake = await wake();
    const { 'store.read': reading, 'store.save': saving } = awake.entries;
    expect(await awake.shut()).toEqual(DONE);
    expect(await awake.save('note.draft', 'a line')).toEqual(DONE);
    expect(await saving.answer({ kind: 'store.save', 'note.size': 40, 'note.place': null, 'note.address': null }, 'page')).toEqual(DONE);
    expect(await awake.read('note.draft')).toEqual(gives('a line'));
    expect(await reading.answer({ kind: 'store.read', item: 'note.size' }, 'page')).toEqual(gives(40));
    expect(await chrome.held()).toEqual({
      'item:store.tidied': { version: 1, value: NOW },
      'item:note.draft': { version: 1, value: 'a line' },
      'item:note.size': { version: 1, value: 40 },
    });
  });
});
