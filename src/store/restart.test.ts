// Line 1 of docs/modules/store.md: what is saved is there after the
// browser restarts.
import { beforeEach, describe, expect, it } from 'vitest';
import { read, save, shut } from '@/store';
import { DONE, FAILED, FAULT, gives, NOW, standIn, wake } from './stand-ins.testing';

let chrome: ReturnType<typeof standIn>;
beforeEach(() => {
  chrome = standIn();
});

describe('1. what is saved is there after a restart', () => {
  it('gives a value to a copy loaded afresh', async () => {
    const place = { side: 'right', pinned: true } as const;
    expect(await (await wake()).save('note.place', place)).toEqual(DONE);
    expect(await (await wake()).read('note.place')).toEqual(gives(place));
  });

  it('gives the start of an item never saved', async () => {
    const { save: keep, read: look } = await wake();
    await keep('note.size', 40);
    expect(await look('note.draft')).toEqual(gives('none yet'));
    expect(await look('note.count')).toEqual(gives(0));
  });

  it('gives a start that nobody can change for the next to read', async () => {
    const { read: look } = await wake();
    const first = await look('note.place');
    if (first.ok) first.value.side = 'right';
    expect(first).toEqual(gives({ side: 'right', pinned: false }));
    expect(await look('note.place')).toEqual(gives({ side: 'left', pinned: false }));
  });

  it('gives the later of two values, of two saves at once too', async () => {
    const { save: keep, read: look } = await wake();
    await Promise.all([keep('note.size', 40), keep('note.size', 41)]);
    expect(await look('note.size')).toEqual(gives(41));
    await keep('note.size', 42);
    expect(await look('note.size')).toEqual(gives(42));
  });

  it.each([
    ["Chrome's promise fails", () => Promise.reject(FAULT)],
    ['Chrome throws at the call', () => { throw FAULT; }],
  ])('gives failed where %s, and a save that failed leaves what was there', async (_when, fail) => {
    const { save: keep, read: look } = await wake();
    await keep('note.size', 40);
    chrome.local.get.mockImplementationOnce(fail);
    expect(await look('note.size')).toEqual(FAILED);
    chrome.local.set.mockImplementationOnce(fail);
    expect(await keep('note.size', 41)).toEqual(FAILED);
    expect(await look('note.size')).toEqual(gives(40));
  });

  // The one test here on the project's own list.
  it('is what the module gives out as `shut`, `read` and `save`', async () => {
    expect(await read('store.tidied')).toEqual(gives(''));
    expect(await shut()).toEqual(DONE);
    expect(await read('store.tidied')).toEqual(gives(NOW));
    expect(await save('store.tidied', '1.0.0')).toEqual(DONE);
    expect(await read('store.tidied')).toEqual(gives('1.0.0'));
  });
});
