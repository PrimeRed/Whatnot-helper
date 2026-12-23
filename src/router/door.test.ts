// Lines 4 to 6 of docs/modules/router.md: what the door listens to,
// that it always answers, and that there is one.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openDoor } from './door';
import { entries, NOT_CARRIED, openOwn, type Own, PAGE, refused, SAVE, SAVED, sellerPage, UNANSWERED } from './stand-ins.testing';
import { askDoor } from './way';

let door: ReturnType<typeof openOwn>;
beforeEach(() => {
  door = openOwn();
});

/** How many listeners are set, on each of the four names. */
const heard = () => {
  const { onMessage, onMessageExternal, onConnect, onConnectExternal } = door.runtime;
  return [onMessage, onMessageExternal, onConnect, onConnectExternal].map(({ listeners }) => listeners.length);
};

describe('4. it listens to the own parts alone', () => {
  it('sets one listener, for messages from the own parts', () => {
    expect(heard()).toEqual([1, 0, 0, 0]);
  });

  it('sets none for an ask', async () => {
    door.close();
    await askDoor<Own, 'note.save'>(SAVE);
    expect(heard()).toEqual([0, 0, 0, 0]);
  });

  it('leaves none once it is closed', async () => {
    door.close();
    expect(heard()).toEqual([0, 0, 0, 0]);
    expect(await door.runtime.hand(SAVE, PAGE)).toEqual([]);
  });
});

describe('5. every message gets one answer, and no error crosses', () => {
  const fault = new Error('the token is made-up');

  // The `error` event of the world that the door runs in.
  const uncaught = () => {
    const seen: unknown[] = [];
    const see = (event: ErrorEvent) => {
      event.preventDefault();
      seen.push(event.error);
    };
    window.addEventListener('error', see);
    return { seen, stop: () => { window.removeEventListener('error', see); } };
  };

  it.each([
    ['an answerer throws', () => door.save.mockImplementationOnce(() => { throw fault; })],
    ["an answerer's promise fails", () => door.save.mockRejectedValueOnce(fault)],
  ])('answers for itself when %s, and hands the error to the browser', async (_when, fail) => {
    const { seen, stop } = uncaught();
    fail();
    const answers = await door.runtime.hand(SAVE, PAGE);
    stop();
    expect(answers).toEqual([UNANSWERED]);
    expect(seen).toEqual([fault]);
  });

  it('answers for itself when the function that knows a seller page throws', async () => {
    const { seen, stop } = uncaught();
    openDoor<Own>(entries().table, () => { throw fault; });
    const answers = await door.runtime.hand(SAVE, PAGE);
    stop();
    expect(answers).toEqual([UNANSWERED]);
    expect(seen).toEqual([fault]);
  });

  it('replies once when Chrome cannot carry the answer, and hands the error to the browser', async () => {
    const { seen, stop } = uncaught();
    // The type check holds an answer to plain data, and a cast passes it by.
    door.save.mockResolvedValueOnce({ ok: true, value: { count: 1n as unknown as number } });
    const answers = await door.runtime.hand(SAVE, PAGE);
    stop();
    expect(answers).toEqual([NOT_CARRIED]);
    expect(seen).toEqual([new TypeError(NOT_CARRIED)]);
  });

  it('answers the next message after a failure', async () => {
    const { stop } = uncaught();
    door.save.mockRejectedValueOnce(fault);
    await door.runtime.hand(SAVE, PAGE);
    stop();
    expect(await door.runtime.hand(SAVE, PAGE)).toEqual([SAVED]);
  });

  it.each([
    ['sender', SAVE, {}],
    ['kind', {}, PAGE],
    ['shape', { ...SAVE, more: 1 }, PAGE],
  ] as const)('gives a refusal for its %s once', async (why, message, sender) => {
    expect(await door.runtime.hand(message, sender)).toEqual([refused(why)]);
  });
});

describe('6. the door stands when open returns, and there is one', () => {
  it('answers a message handed over right after the call', async () => {
    openDoor<Own>(entries().table, sellerPage);
    const answers = door.runtime.hand(SAVE, PAGE);
    expect(await answers).toEqual([SAVED]);
  });

  it('answers once, by the later table, when it is opened again', async () => {
    const later = entries();
    later.save.mockResolvedValue({ ok: true, value: { count: 2 } });
    openDoor<Own>(later.table, sellerPage);
    expect(heard()).toEqual([1, 0, 0, 0]);
    expect(await door.runtime.hand(SAVE, PAGE)).toEqual([{ ok: true, value: { count: 2 } }]);
    expect(door.save).not.toHaveBeenCalled();
  });

  it('is not closed by the function of an earlier door', () => {
    const close = openDoor<Own>(entries().table, sellerPage);
    door.close();
    expect(heard()).toEqual([1, 0, 0, 0]);
    close();
    expect(heard()).toEqual([0, 0, 0, 0]);
  });

  it('stays closed when it is closed twice', () => {
    const remove = vi.spyOn(door.runtime.onMessage, 'removeListener');
    door.close();
    door.close();
    expect(heard()).toEqual([0, 0, 0, 0]);
    expect(remove).toHaveBeenCalled();
  });
});
