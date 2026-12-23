// Line 10 of docs/modules/shell.md: the background part has the door
// open and the closing asked in its first turn. On the real `router`,
// with a stand-in for `store`'s `shut`.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Check, type Entry, record } from '@/router';
import { startBackground } from '@/shell';
import { entries as store } from '@/store';
import { ELSEWHERE, HELLO, HOST, ID, NOTHING, REFUSED, settled, SHOW, standIn } from './stand-ins.testing';

type Others = Parameters<typeof startBackground>[0];
type Shut = Parameters<typeof startBackground>[1];
// `store`'s entries stand for every other module's. The cast is for the
// type check, which wants an entry of each kind on the list in `types`:
// these tests hold whatever kinds are on it.
const entries = store as Others;
const PAGE = { id: ID, url: SHOW, origin: HOST, frameId: 0, tab: { url: SHOW } };
const OWN = { id: ID, url: `chrome-extension://${ID}/settings.html`, origin: `chrome-extension://${ID}` };

let chrome: ReturnType<typeof standIn>;
const shut = vi.fn<Shut>();
beforeEach(() => {
  chrome = standIn();
  shut.mockReset().mockResolvedValue({ ok: true, value: null });
});

describe('10. by the time it returns', () => {
  it('the door stands, and the closing was asked once', () => {
    startBackground(entries, shut);
    expect(chrome.listeners).toHaveLength(1);
    expect(shut).toHaveBeenCalledOnce();
  });

  it("answers a `shell.hello` from a seller page's script with nothing", async () => {
    startBackground(entries, shut);
    expect(await chrome.hand(HELLO, PAGE)).toEqual(NOTHING);
  });

  it.each([
    ['an own page', OWN],
    ["the script in a tab that shows no seller page", { ...PAGE, tab: { url: ELSEWHERE } }],
  ])('refuses the same from %s', async (_who, sender) => {
    startBackground(entries, shut);
    expect(await chrome.hand(HELLO, sender)).toEqual(REFUSED);
  });

  it("hands the other modules' kinds to their own entries", async () => {
    const answer = vi.fn(() => Promise.resolve(NOTHING));
    // Its check is its own, whatever `store`'s list asks of a save by
    // then: the cast is for the type check, which goes by that list.
    const asks = record<object>({}) as Check<never>;
    const save: Entry<'store.save'> = { from: ['page'], asks, answer };
    startBackground({ ...entries, 'store.save': save }, shut);
    expect(await chrome.hand({ kind: 'store.save' }, PAGE)).toEqual(NOTHING);
    expect(answer).toHaveBeenCalledOnce();
  });

  it('gives back what closes the door', () => {
    startBackground(entries, shut)();
    expect(chrome.listeners).toHaveLength(0);
  });
});

describe('10. where the closing fails', () => {
  it('throws nothing, and the door stands', async () => {
    shut.mockResolvedValue({ ok: false, reason: { kind: 'failed' } });
    startBackground(entries, shut);
    // An error that nobody caught by then would fail the run.
    await settled();
    expect(await chrome.hand(HELLO, PAGE)).toEqual(NOTHING);
  });
});
