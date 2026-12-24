// Lines 2, 8, 9 and 10 of docs/modules/screen.md, as far as jsdom can
// tell: the way between the two screens, what is kept of it and what
// is told of it.
import { describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { own, screen, shows } from '@/screen';
import {
  actionsSide, because, closeByAnother, DONE, hosts, isLifted, lines, looks, NOT_KEPT, pressKey, settled, started, swapSides, toHelper, toWhatnot, useStage,
} from './stand-ins.testing';

const stage = useStage();
const saved = () => stage.asked.filter(({ kind }) => kind === 'store.save').map((asked) => asked['screen.look']);

/** Every word of `shows` from now on. */
function told(life: Life): boolean[] {
  const all: boolean[] = [];
  shows(life, ({ helper }) => all.push(helper));
  return all;
}

/** Starts the part with its answer held back, and gives what lets it come. */
async function unanswered(): Promise<{ life: Life; answer: (value: unknown) => Promise<void> }> {
  let reply: (value: unknown) => void = () => undefined;
  stage.answers.read = new Promise((give) => { reply = give; });
  const { life } = await started(stage);
  return {
    life,
    answer: async (value) => {
      reply(value);
      await settled();
    },
  };
}

describe('9. which screen shows first', () => {
  it("is Whatnot's own until `store` has answered, with the switch in the box", async () => {
    const { answer } = await unanswered();
    expect(isLifted()).toBe(false);
    expect(toHelper).not.toThrow();
    expect(isLifted()).toBe(true);
    // It is laid out by the start: the screen has its sides.
    expect(actionsSide()).toBe('left');
    await answer({ ok: true, value: looks('left') });
  });

  it("is Whatnot's own where that was left", async () => {
    stage.answers.read = { ok: true, value: looks('left', 0.5, false) };
    await started(stage);
    vi.advanceTimersByTime(5000);
    expect(isLifted()).toBe(false);
    toHelper();
    expect(isLifted()).toBe(true);
  });

  it('is what the seller pressed before the answer came, and the side is the one that was kept', async () => {
    const { life, answer } = await unanswered();
    const all = told(life);
    toHelper();
    await settled();
    // What was kept is not known yet, and is not written over.
    expect(saved()).toEqual([]);
    await answer({ ok: true, value: looks('right', 0.4, false) });
    expect(isLifted()).toBe(true);
    expect(actionsSide()).toBe('right');
    expect(saved()).toEqual([looks('right', 0.4, true)]);
    expect(all).toEqual([false, true]);
  });

  it("stays Whatnot's own where the seller went there and back before the answer", async () => {
    const { answer } = await unanswered();
    toHelper();
    toWhatnot();
    await answer({ ok: true, value: looks('left') });
    expect(isLifted()).toBe(false);
  });
});

describe('9. each switch', () => {
  it('is kept, with the side and the share', async () => {
    stage.answers.read = { ok: true, value: looks('right', 0.4) };
    await started(stage);
    toWhatnot();
    expect(isLifted()).toBe(false);
    toHelper();
    expect(isLifted()).toBe(true);
    expect(saved()).toEqual([looks('right', 0.4, false), looks('right', 0.4, true)]);
    await settled();
    expect(isLifted()).toBe(true);
    expect(lines()).toEqual([]);
  });

  it('is told at once and once, and first how it stands', async () => {
    const { life } = await started(stage);
    const all = told(life);
    expect(all).toEqual([true]);
    toWhatnot();
    expect(all).toEqual([true, false]);
    swapSides();
    toHelper();
    await settled();
    expect(all).toEqual([true, false, true]);
  });

  it('is told to no one whose function was called or whose life has ended', async () => {
    await started(stage);
    const other = stage.another();
    const [first, second] = [vi.fn(), vi.fn()];
    const stop = shows(other.life, first);
    shows(other.life, second);
    stop();
    toWhatnot();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledTimes(2);
    other.end();
    toHelper();
    expect(second).toHaveBeenCalledTimes(2);
  });

  it('is told to the others, too, where one of them throws', async () => {
    const { life } = await started(stage);
    const fault = new Error('a fault of the listener');
    shows(life, ({ helper }) => {
      if (!helper) throw fault;
    });
    const all = told(life);
    toWhatnot();
    expect(all).toEqual([true, false]);
    expect(stage.errors()).toEqual([fault]);
  });
});

it("9. with no screen started, it is Whatnot's own that shows", () => {
  expect(told(stage.another().life)).toEqual([false]);
});

describe('8. a switch that could not be kept', () => {
  it.each([['failed', because('failed')], ['unanswered', undefined]])('holds all the same with `%s`, and the fault shows until the next', async (_kind, answer) => {
    stage.answers.save = answer;
    await started(stage);
    toWhatnot();
    await settled();
    expect(isLifted()).toBe(false);
    expect(lines()).toEqual([['alert', NOT_KEPT]]);
    stage.answers.save = DONE;
    toHelper();
    expect(lines()).toEqual([]);
    await settled();
    expect(lines()).toEqual([]);
  });
});

describe('2. the key', () => {
  it('goes there and back', async () => {
    await started(stage);
    pressKey();
    expect(isLifted()).toBe(false);
    pressKey();
    expect(isLifted()).toBe(true);
  });

  it.each(['ctrlKey', 'altKey', 'shiftKey', 'metaKey'])('does nothing with %s', async (held) => {
    await started(stage);
    pressKey({ [held]: true });
    expect(isLifted()).toBe(true);
    expect(saved()).toEqual([]);
  });

  it('does nothing once the life has ended', async () => {
    const { end } = await started(stage);
    end();
    pressKey();
    expect(saved()).toEqual([]);
  });
});

it('a close by another hand is a switch', async () => {
  const { life } = await started(stage);
  const all = told(life);
  closeByAnother();
  await settled();
  expect(all).toEqual([true, false]);
  expect(saved()).toEqual([looks('left', 0.5, false)]);
  toHelper();
  expect(isLifted()).toBe(true);
});

it("thrown out by the page on Whatnot's own screen, the element is back and the screen stays as it was", async () => {
  await started(stage);
  toWhatnot();
  const [host] = hosts();
  host?.remove();
  vi.advanceTimersByTime(1000);
  expect(hosts()).toEqual([host]);
  expect(isLifted()).toBe(false);
});

it('10. `own` gives the one element, and none with no screen', async () => {
  expect(own()).toEqual([]);
  const { life, end } = stage.another();
  screen(life, new URL(location.href));
  expect(own()).toEqual(hosts());
  expect(own()).toHaveLength(1);
  await settled();
  end();
  expect(own()).toEqual([]);
});
