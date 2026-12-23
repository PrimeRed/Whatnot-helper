// Line 7 of docs/modules/router.md: an ask always gives a result.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ask } from '@/router';
import { type Own, PAGE, openOwn, refused, SAVE, SAVED, standIn, UNANSWERED } from './stand-ins.testing';
import { askDoor } from './way';

describe('7. an ask always gives a result', () => {
  let stand: ReturnType<typeof standIn>;
  beforeEach(() => {
    stand = standIn();
  });

  const save = () => askDoor<Own, 'note.save'>(SAVE);
  /** Asks once, and holds that it was sent once, as it is. */
  const asked = async () => {
    const answer = await save();
    expect(stand.runtime.sendMessage.mock.calls).toEqual([[SAVE]]);
    return answer;
  };

  it.each([
    ['an answer', SAVED],
    ['an answer of nothing', { ok: true, value: null }],
    ["the answering module's reason", { ok: false, reason: { kind: 'full' } }],
    ['a refusal', refused('shape')],
    ["the door's own word that nothing came", UNANSWERED],
  ])('gives %s as it came', async (_what, came) => {
    stand.runtime.sendMessage.mockResolvedValue(came);
    expect(await asked()).toEqual(came);
  });

  it('gives unanswered when Chrome throws at the call', async () => {
    stand.runtime.sendMessage.mockImplementation(() => { throw new Error('Extension context invalidated.'); });
    expect(await asked()).toEqual(UNANSWERED);
  });

  it("gives unanswered when Chrome's promise fails", async () => {
    stand.runtime.sendMessage.mockRejectedValue(new Error('Could not establish connection. Receiving end does not exist.'));
    expect(await asked()).toEqual(UNANSWERED);
  });

  it.each([
    ['nothing at all', undefined],
    ['null', null],
    ['a text', 'ok'],
    ['a list', [true]],
    ['an empty record', {}],
    ['a success with no value', { ok: true }],
    ['a failure with no reason', { ok: false }],
    ['a failure with a reason of no kind', { ok: false, reason: {} }],
    ['a failure with a text for its reason', { ok: false, reason: 'full' }],
    ['an ok that is no yes or no', { ok: 1, value: 1, reason: { kind: 'full' } }],
  ])('gives unanswered when what came back is no result: %s', async (_what, came) => {
    stand.runtime.sendMessage.mockResolvedValue(came);
    expect(await asked()).toEqual(UNANSWERED);
  });

  it.each([
    ['no `chrome`', undefined],
    ['a `chrome` with no runtime', {}],
    ['a runtime cut off from its extension', { runtime: {} }],
  ])('gives unanswered where there is no extension: %s', async (_what, chrome) => {
    vi.stubGlobal('chrome', chrome);
    expect(await save()).toEqual(UNANSWERED);
  });

  it('gives unanswered where the name `chrome` is not known at all', async () => {
    vi.unstubAllGlobals();
    expect('chrome' in globalThis).toBe(false);
    expect(await save()).toEqual(UNANSWERED);
  });

  // The one test here on a kind of the list in `types`.
  it('is what the module gives out as `ask`', async () => {
    stand.runtime.sendMessage.mockResolvedValue({ ok: true, value: null });
    expect(await ask({ kind: 'shell.hello' })).toEqual({ ok: true, value: null });
    expect(stand.runtime.sendMessage.mock.calls).toEqual([[{ kind: 'shell.hello' }]]);
  });

  it('reaches the door, and brings its answer back', async () => {
    const door = openOwn();
    door.runtime.sendMessage.mockImplementation(async (message) => (await door.runtime.hand(message, PAGE))[0]);
    expect(await save()).toEqual(SAVED);
    expect(door.save).toHaveBeenCalledOnce();
  });
});
