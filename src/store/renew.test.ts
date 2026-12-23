// Line 4 of docs/modules/store.md: a value that an older version kept.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Wire } from '@/types';
import { DONE, gives, OWN, standIn, wake } from './stand-ins.testing';

const KEY = 'item:note.size';
const START = OWN['note.size'].start;

let chrome: ReturnType<typeof standIn>;
beforeEach(() => {
  chrome = standIn();
});

type Renew = (kept: Wire, version: number) => number | null;
/** The module with `note.size` at version 2. It was a text at version 1. */
const updated = (renew?: Renew) =>
  wake({ ...OWN, 'note.size': { ...OWN['note.size'], version: 2, ...(renew && { renew }) } });
const fromText: Renew = (kept) => (typeof kept === 'string' ? Number(kept) : null);

describe('4. a value of an older version is read, or put right', () => {
  it('reads as what renew makes of it, and the read writes nothing', async () => {
    const old = { [KEY]: { version: 1, value: '40' } };
    await chrome.lay(old);
    const renew = vi.fn(fromText);
    const { read } = await updated(renew);
    expect(await read('note.size')).toEqual(gives(40));
    expect(renew.mock.calls).toEqual([['40', 1]]);
    expect(chrome.calls).toEqual(['setAccessLevel', 'get']);
    expect(await chrome.held()).toEqual(old);
  });

  it("does not renew a value of today's version", async () => {
    await chrome.lay({ [KEY]: { version: 2, value: 40 } });
    const renew = vi.fn(fromText);
    expect(await (await updated(renew)).read('note.size')).toEqual(gives(40));
    expect(renew).not.toHaveBeenCalled();
  });

  it.each([
    ['renew gives nothing', { version: 1, value: [40] }, fromText],
    ['the item has no renew', { version: 1, value: '40' }, undefined],
    ['the version kept is newer', { version: 3, value: '40' }, fromText],
    ['what is kept is a bare value', 40, fromText],
    ['what is kept is nothing', null, fromText],
    ['what is kept is a list', [2, 40], fromText],
    ['what is kept has no version', { value: 40 }, fromText],
    ['what is kept has a text for its version', { version: '2', value: 40 }, fromText],
    ['what is kept has no value', { version: 2 }, fromText],
    ['what is kept has nothing for its value', { version: 2, value: null }, fromText],
  ])('reads as the start where %s, and a save after it stands', async (_where, kept, renew) => {
    await chrome.lay({ [KEY]: kept });
    const { read, save } = await updated(renew);
    expect(await read('note.size')).toEqual(gives(START));
    expect(chrome.local.set).not.toHaveBeenCalled();
    expect(await save('note.size', 41)).toEqual(DONE);
    expect(await chrome.held()).toEqual({ [KEY]: { version: 2, value: 41 } });
    expect(await read('note.size')).toEqual(gives(41));
  });

  it('reads as the start where renew throws, and hands the error to the browser', async () => {
    await chrome.lay({ [KEY]: { version: 1, value: '40' } });
    const fault = new Error('renew has a fault');
    const seen: unknown[] = [];
    const see = (event: ErrorEvent) => {
      event.preventDefault();
      seen.push(event.error);
    };
    window.addEventListener('error', see);
    const { read } = await updated(() => { throw fault; });
    expect(await read('note.size')).toEqual(gives(START));
    window.removeEventListener('error', see);
    expect(seen).toEqual([fault]);
  });

  it('keeps a save over a renewed value', async () => {
    await chrome.lay({ [KEY]: { version: 1, value: '40' } });
    const { save } = await updated(fromText);
    await save('note.size', 41);
    expect(await chrome.held()).toEqual({ [KEY]: { version: 2, value: 41 } });
  });
});
