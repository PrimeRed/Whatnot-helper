// Line 5 of docs/modules/store.md: what is no longer on the list is
// removed after an update, and nothing else.
import { beforeEach, describe, expect, it } from 'vitest';
import { DONE, FAILED, FAULT, NOW, standIn, wake } from './stand-ins.testing';

let chrome: ReturnType<typeof standIn>;
beforeEach(() => {
  chrome = standIn();
});

const LISTED = { 'item:note.size': { version: 1, value: 40 }, 'item:note.draft': { version: 7, value: 'newer' } };
const OTHERS = { 'secret:token': 'sealed', 'note.gone': 1, 'items:note.gone': 2 };
const GONE = { 'item:note.gone': { version: 1, value: 'old' }, 'item:constructor': { version: 1, value: 'old' }, 'item:': 3 };
const tidiedAt = (value: string) => ({ 'item:store.tidied': { version: 1, value } });

describe('5. what is no longer on the list is removed after an update', () => {
  it.each([
    ['an older version', tidiedAt('1.1.9')],
    ['a newer version', tidiedAt('1.3.0')],
    ['no version', {}],
  ])('removes it, and nothing else, where %s last tidied', async (_which, tidied) => {
    await chrome.lay({ ...LISTED, ...OTHERS, ...GONE, ...tidied });
    expect(await (await wake()).shut()).toEqual(DONE);
    expect(await chrome.held()).toEqual({ ...LISTED, ...OTHERS, ...tidiedAt(NOW) });
  });

  it('holds the version though there was nothing to remove', async () => {
    await chrome.lay(LISTED);
    expect(await (await wake()).shut()).toEqual(DONE);
    expect(await chrome.held()).toEqual({ ...LISTED, ...tidiedAt(NOW) });
  });

  it('asks for no list of keys where this version has tidied', async () => {
    const before = { ...LISTED, ...GONE, ...tidiedAt(NOW) };
    await chrome.lay(before);
    expect(await (await wake()).shut()).toEqual(DONE);
    expect(chrome.calls).toEqual(['setAccessLevel', 'get']);
    expect(await chrome.held()).toEqual(before);
  });

  it.each([
    ['the read of the version', 'get'],
    ['the list of keys', 'getKeys'],
    ['the removing', 'remove'],
    ['the keeping of the version', 'set'],
  ] as const)('gives failed where %s fails, and tidies at the next start', async (_what, call) => {
    await chrome.lay({ ...LISTED, ...GONE, ...tidiedAt('1.1.9') });
    chrome.local[call].mockRejectedValueOnce(FAULT);
    expect(await (await wake()).shut()).toEqual(FAILED);
    expect(await chrome.held()).toMatchObject({ ...LISTED, ...tidiedAt('1.1.9') });
    expect(await (await wake()).shut()).toEqual(DONE);
    expect(await chrome.held()).toEqual({ ...LISTED, ...tidiedAt(NOW) });
  });
});
