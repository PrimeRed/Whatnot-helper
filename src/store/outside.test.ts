// Line 6 of docs/modules/store.md: an item is saved from outside only
// by whom its line names, and all or nothing.
import { beforeEach, describe, expect, it } from 'vitest';
import { open } from '@/router';
import { entries } from '@/store';
import { entriesOf } from './answers';
import { askRead, askSave } from './asking';
import { DENIED, DONE, FAILED, FAULT, gives, OWN, type Own, standIn, wake } from './stand-ins.testing';

let chrome: ReturnType<typeof standIn>;
let awake: Awaited<ReturnType<typeof wake>>;
beforeEach(async () => {
  chrome = standIn();
  awake = await wake();
});

const SAVE = { kind: 'store.save', 'note.size': null, 'note.place': null, 'note.address': null } as const;

describe('6. who may ask', () => {
  it('names the page and the own pages, and no other', () => {
    for (const given of [entries, awake.entries]) {
      expect(given['store.read'].from).toEqual(['page', 'own']);
      expect(given['store.save'].from).toEqual(['page', 'own']);
    }
  });
});

describe('6. the answerer of store.save', () => {
  const answer = (...given: Parameters<typeof awake.entries['store.save']['answer']>) => awake.entries['store.save'].answer(...given);

  it('keeps each value that came, and leaves the rest as it was', async () => {
    await awake.save('note.address', 'before');
    expect(await answer({ ...SAVE, 'note.size': 40, 'note.place': { side: 'right', pinned: true } }, 'page')).toEqual(DONE);
    expect(await chrome.held()).toEqual({
      'item:note.address': { version: 1, value: 'before' },
      'item:note.size': { version: 1, value: 40 },
      'item:note.place': { version: 1, value: { side: 'right', pinned: true } },
    });
  });

  it('keeps all of a save in one call, so that it cannot be half done', async () => {
    chrome.local.set.mockRejectedValueOnce(FAULT);
    const both = { ...SAVE, 'note.size': 40, 'note.address': 'obs' };
    expect(await answer(both, 'own')).toEqual(FAILED);
    expect(await chrome.held()).toEqual({});
    expect(await answer(both, 'own')).toEqual(DONE);
    expect(chrome.local.set).toHaveBeenCalledTimes(2);
  });

  it("denies the page an item that is an own page's to save, and keeps none of it", async () => {
    const both = { ...SAVE, 'note.size': 40, 'note.address': 'obs' };
    expect(await answer(both, 'page')).toEqual(DENIED);
    expect(await chrome.held()).toEqual({});
    expect(await answer(both, 'own')).toEqual(DONE);
    expect(await awake.read('note.address')).toEqual(gives('obs'));
    expect(await awake.read('note.size')).toEqual(gives(40));
  });

  // Should the door and the list ever be out of step: a cast stands
  // for the door here.
  it.each(['note.draft', 'note.count', 'nobody.listed', 'constructor'])('denies %s to both', async (item) => {
    const stray = { ...SAVE, 'note.size': 40, [item]: 1 };
    expect(await answer(stray, 'page')).toEqual(DENIED);
    expect(await answer(stray, 'own')).toEqual(DENIED);
    expect(await chrome.held()).toEqual({});
  });

  it('has nothing to do for a save of nothing', async () => {
    expect(await answer(SAVE, 'page')).toEqual(DONE);
    expect(chrome.local.set).not.toHaveBeenCalled();
  });
});

describe('6. the answerer of store.read', () => {
  const answer = (item: string) => awake.entries['store.read'].answer({ kind: 'store.read', item: item as 'note.size' }, 'page');

  it('gives an open item as a read does', async () => {
    expect(await answer('note.size')).toEqual(gives(12));
    await awake.save('note.size', 40);
    expect(await answer('note.size')).toEqual(gives(40));
    expect(await answer('note.count')).toEqual(gives(0));
    chrome.local.get.mockRejectedValueOnce(FAULT);
    expect(await answer('note.size')).toEqual(FAILED);
  });

  it.each(['note.draft', 'store.tidied', 'nobody.listed', 'constructor'])('denies %s, and reads nothing', async (item) => {
    expect(await answer(item)).toEqual(DENIED);
    expect(chrome.calls).toEqual([]);
  });
});

describe('6. askRead and askSave', () => {
  const UNANSWERED = { ok: false, reason: { kind: 'unanswered' } };
  const SHAPE = { ok: false, reason: { kind: 'refused', why: 'shape' } };
  const read = () => askRead<Own, 'note.size'>('note.size');
  const save = () => askSave<Own, 'note.size'>(OWN, 'note.size', 40);

  it('ask for one item, by the two kinds', async () => {
    chrome.sendMessage.mockResolvedValue(DONE);
    await read();
    await save();
    expect(chrome.sendMessage.mock.calls).toEqual([[{ kind: 'store.read', item: 'note.size' }], [{ ...SAVE, 'note.size': 40 }]]);
  });

  it.each([
    ['an answer', gives(40)],
    ['failed', FAILED],
    ['denied', DENIED],
    ["the door's refusal", SHAPE],
    ["the door's unanswered", UNANSWERED],
  ])('give %s as it came', async (_what, came) => {
    chrome.sendMessage.mockResolvedValue(came);
    expect(await read()).toEqual(came);
    expect(await save()).toEqual(came);
  });

  it('give unanswered, and do not throw, where Chrome fails', async () => {
    chrome.sendMessage.mockRejectedValueOnce(FAULT);
    expect(await read()).toEqual(UNANSWERED);
    chrome.sendMessage.mockImplementationOnce(() => { throw FAULT; });
    expect(await save()).toEqual(UNANSWERED);
  });
});

describe("6. the two kinds through the router's own door", () => {
  // `open` takes the list in `types` alone, so a cast hands it the
  // entries of the tests' list.
  const opened = (from: 'page' | 'own') => {
    open(entriesOf<Own, typeof OWN>(OWN) as never, () => true);
    chrome.join(from);
  };
  const SHAPE = { ok: false, reason: { kind: 'refused', why: 'shape' } };

  it('brings a value there and back', async () => {
    opened('page');
    const place = { side: 'right', pinned: true } as const;
    expect(await askSave<Own, 'note.place'>(OWN, 'note.place', place)).toEqual(DONE);
    expect(await askRead<Own, 'note.place'>('note.place')).toEqual(gives(place));
    expect(await askRead<Own, 'note.size'>('note.size')).toEqual(gives(12));
  });

  it('denies the page what an own page may save', async () => {
    opened('page');
    expect(await askSave<Own, 'note.address'>(OWN, 'note.address', 'obs')).toEqual(DENIED);
    opened('own');
    expect(await askSave<Own, 'note.address'>(OWN, 'note.address', 'obs')).toEqual(DONE);
  });

  it("is stopped at the door by the item's check, and by a name that is not open", async () => {
    opened('own');
    expect(await askSave<Own, 'note.size'>(OWN, 'note.size', 100)).toEqual(SHAPE);
    expect(await askRead<Own, 'note.draft'>('note.draft')).toEqual(SHAPE);
    expect(await chrome.held()).toEqual({});
  });
});
