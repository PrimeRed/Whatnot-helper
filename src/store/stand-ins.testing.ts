// What the tests of this module share: a stand-in for Chrome on WXT's
// in-memory area, which records each call, and a list of items of
// their own. It is this module's own: no other may import it.
import { afterEach, expect, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { flag, oneOf, record, whole, words } from '@/router';
import type { ListOf } from './list';

const ID = 'abcdefghijklmnopabcdefghijklmnop';
/** The version of the helper that runs. */
export const NOW = '1.2.0';
/** What Chrome says when it refuses. None of it may cross. */
export const FAULT = new Error('Chrome said why, at length');

export const FAILED = { ok: false, reason: { kind: 'failed' } } as const;
export const DENIED = { ok: false, reason: { kind: 'denied' } } as const;
export const DONE = { ok: true, value: null } as const;
/** A success with this value. */
export const gives = (value: unknown) => ({ ok: true, value });

// Chrome keeps a copy, as JSON, and gives a copy back.
const carried = (value: unknown): unknown => {
  const text = JSON.stringify(value) as string | undefined;
  return text === undefined ? undefined : JSON.parse(text);
};

// Line 3, for every test of a file that imports this one: the synced
// area and the ones beside it are not so much as looked at.
const strayed: string[] = [];
const untouched = (area: string): object => new Proxy({}, {
  get: (_none, name) => {
    strayed.push(`${area}.${String(name)}`);
    return undefined;
  },
});
afterEach(() => {
  expect(strayed.splice(0)).toEqual([]);
});

/** Puts Chrome's stand-in in place, with an area that is empty. */
export function standIn() {
  fakeBrowser.reset();
  const area = fakeBrowser.storage.local;
  /** Every call of the area, by its name, in order. */
  const calls: string[] = [];
  // What each call does. A test may say otherwise.
  const local = {
    setAccessLevel: vi.fn<(to: { accessLevel: string }) => Promise<void>>(() => Promise.resolve()),
    getKeys: vi.fn(async () => Object.keys(await area.get(null))),
    get: vi.fn(async (key: string) => carried(await area.get(key)) as Record<string, unknown>),
    set: vi.fn((items: Record<string, unknown>) => area.set(carried(items) as Record<string, unknown>)),
    remove: vi.fn((keys: string[]) => area.remove(keys)),
  };
  const recorded = Object.fromEntries(Object.entries(local).map(([name, does]) => [name, (given: never) => {
    calls.push(name);
    return does(given);
  }]));
  const sendMessage = vi.fn<(message: unknown) => Promise<unknown>>();
  const listeners: ((message: unknown, sender: object, reply: (answer: unknown) => void) => unknown)[] = [];
  vi.stubGlobal('chrome', {
    runtime: {
      id: ID,
      getManifest: () => ({ version: NOW }),
      sendMessage,
      onMessage: { addListener: (one: (typeof listeners)[number]) => listeners.push(one), removeListener: () => undefined },
    },
    storage: { local: recorded, sync: untouched('sync'), session: untouched('session'), managed: untouched('managed') },
  });
  return {
    local,
    calls,
    sendMessage,
    /** All that the area holds. Asking for it is no call. */
    held: () => area.get(null),
    /** Lays this in the area, as it was before. It is no call. */
    lay: (items: Record<string, unknown>) => area.set(items),
    /** Joins `ask` to the door, as an own page's or the page's script's. */
    join: (from: 'page' | 'own') => {
      const origin = from === 'own' ? `chrome-extension://${ID}` : 'https://www.whatnot.com';
      const url = `${origin}/`;
      sendMessage.mockImplementation((message) => new Promise((reply) => {
        for (const one of listeners) one(carried(message), { id: ID, origin, frameId: 0, tab: { url } }, (answer) => { reply(carried(answer)); });
      }));
    },
  };
}

/** The items of the tests, and what each holds. */
export type Own = {
  'store.tidied': string;
  'note.draft': string;
  'note.size': number;
  'note.place': { side: 'left' | 'right'; pinned: boolean };
  'note.address': string;
  'note.count': number;
};

export const OWN = {
  'store.tidied': { version: 1, start: '', open: false },
  // Inside: the background part's alone.
  'note.draft': { version: 1, start: 'none yet', open: false },
  // Open, and saved by both, by an own page alone, and by nobody.
  'note.size': { version: 1, start: 12, open: true, savedBy: ['page', 'own'], check: whole(1, 99) },
  'note.place': {
    version: 1,
    start: { side: 'left', pinned: false },
    open: true,
    savedBy: ['page', 'own'],
    check: record({ side: oneOf('left', 'right'), pinned: flag }),
  },
  'note.address': { version: 1, start: 'localhost', open: true, savedBy: ['own'], check: words(20) },
  'note.count': { version: 1, start: 0, open: true, savedBy: [] },
} satisfies ListOf<Own>;

/**
 * The module as a waking of the background part has it: a copy loaded
 * afresh, on the tests' list or on one like it.
 */
export async function wake(list: ListOf<Own> = OWN) {
  vi.resetModules();
  const { readFrom, saveTo, shutOn } = await import('./keep');
  const { entriesOf } = await import('./answers');
  return {
    shut: () => shutOn(list),
    read: <I extends keyof Own>(item: I) => readFrom<Own, I>(list, item),
    save: <I extends keyof Own>(item: I, value: Own[I]) => saveTo<Own, I>(list, item, value),
    entries: entriesOf<Own, typeof OWN>(list as typeof OWN),
  };
}
