// Lines 5 and 9 of docs/modules/screen.md, as far as jsdom can tell:
// what the part asks at its start, and how it goes on without an answer.
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@/screen';
import { actionsSide, because, hosts, isLifted, lines, looks, NOT_KEPT, settled, started, swapSides, useStage } from './stand-ins.testing';

const stage = useStage();

describe('9. until `store` has answered', () => {
  it("the helper's screen is not lifted, and then it is", async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    const { life } = stage.another();
    screen(life, new URL(location.href));
    await settled();
    expect(stage.asked).toEqual([{ kind: 'store.read', item: 'screen.look' }]);
    expect(isLifted()).toBe(false);
    answer({ ok: true, value: looks('left') });
    await settled();
    expect(isLifted()).toBe(true);
  });

  it.each(['failed', 'denied', 'refused'])('with `%s` it goes by the start, and says nothing', async (kind) => {
    stage.answers.read = because(kind);
    await started(stage);
    expect(isLifted()).toBe(true);
    expect(actionsSide()).toBe('left');
    expect(lines()).toEqual([]);
  });

  it('with no answer that is one, too', async () => {
    stage.answers.read = undefined;
    await started(stage);
    expect(isLifted()).toBe(true);
    expect(lines()).toEqual([]);
  });

  it('an answer that comes after the life has ended lifts nothing', async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    const { end } = await started(stage);
    end();
    answer({ ok: true, value: looks('left') });
    await settled();
    expect(hosts()).toEqual([]);
  });
});

describe('5. the side that the actions sit on', () => {
  it('is the one that was kept', async () => {
    stage.answers.read = { ok: true, value: looks('right') };
    await started(stage);
    expect(actionsSide()).toBe('right');
  });

  it('is kept at each swap, the share with it', async () => {
    stage.answers.read = { ok: true, value: looks('left', 0.4) };
    await started(stage);
    swapSides();
    expect(actionsSide()).toBe('right');
    swapSides();
    expect(actionsSide()).toBe('left');
    expect(stage.asked.slice(1)).toEqual([
      { kind: 'store.save', 'screen.look': looks('right', 0.4), 'quiet-chat.look': null },
      { kind: 'store.save', 'screen.look': looks('left', 0.4), 'quiet-chat.look': null },
    ]);
    await settled();
    expect(lines()).toEqual([]);
  });

  it.each([['failed', because('failed')], ['unanswered', undefined]])('swaps all the same where the save gives `%s`', async (_kind, answer) => {
    stage.answers.save = answer;
    await started(stage);
    swapSides();
    await settled();
    expect(actionsSide()).toBe('right');
    // 8. The fault shows until the next swap.
    expect(lines()).toEqual([['alert', NOT_KEPT]]);
    swapSides();
    expect(lines()).toEqual([]);
    await settled();
    expect(lines()).toEqual([['alert', NOT_KEPT]]);
    stage.answers.save = { ok: true, value: null };
    swapSides();
    await settled();
    expect(lines()).toEqual([]);
  });

  it('a failure that comes after a later swap was kept is not said', async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.save = new Promise((reply) => { answer = reply; });
    await started(stage);
    swapSides();
    stage.answers.save = { ok: true, value: null };
    swapSides();
    await settled();
    answer(because('failed'));
    await settled();
    expect(lines()).toEqual([]);
  });
});

describe('the one element', () => {
  it('is back within a second of the page throwing it out, and lifted', async () => {
    await started(stage);
    const [host] = hosts();
    host?.remove();
    vi.advanceTimersByTime(1000);
    expect(hosts()).toEqual([host]);
    expect(isLifted()).toBe(true);
  });

  it('is lifted, too, where the page threw it out before the answer came', async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    await started(stage);
    const [host] = hosts();
    host?.remove();
    answer({ ok: true, value: looks('left') });
    await settled();
    expect(hosts()).toEqual([host]);
    expect(isLifted()).toBe(true);
  });

  it('is gone with the life, and is made anew in the next', async () => {
    const { end } = await started(stage);
    const [old] = hosts();
    end();
    expect(hosts()).toEqual([]);
    vi.advanceTimersByTime(5000);
    expect(hosts()).toEqual([]);
    await started(stage);
    expect(hosts()).toHaveLength(1);
    expect(hosts()[0]).not.toBe(old);
  });
});
