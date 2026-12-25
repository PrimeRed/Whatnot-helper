// Line 2 of docs/modules/quiet-chat.md: the switch shows the joins
// again, and is remembered.
import { describe, expect, it, vi } from 'vitest';
import { around, because, join, joins, NOT_KEPT, noticed, quietChat, say, screen, settled, shown, started, tell, theSwitch, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);
const READ = { kind: 'store.read', item: 'quiet-chat.look' };
const saves = () => stage.asked.filter(({ kind }) => kind === 'store.save').map((asked) => asked['quiet-chat.look']);

describe('2. a turn of the switch', () => {
  it('to on shows each join where it came, with no count, and those that come', async () => {
    await started(stage);
    tell('stood', join('ada'), say('bea', 'one'), join('cleo'), join('dora'), say('bea', 'two'));
    turnSwitch();
    expect(theSwitch().checked).toBe(true);
    expect(shown()).toEqual(['ada joined', 'bea one', 'cleo joined', 'dora joined', 'bea two']);
    expect(around()).toEqual(['Show joins']);
    tell('came', join('eve'), say('bea', 'three'));
    expect(shown().slice(5)).toEqual(['eve joined', 'bea three']);
  });

  it('to off shows none, and counts every join since the chat began', async () => {
    await started(stage);
    tell('stood', join('ada'), say('bea', 'one'));
    turnSwitch();
    tell('came', ...joins(3));
    turnSwitch();
    expect(theSwitch().checked).toBe(false);
    expect(shown()).toEqual(['bea one']);
    expect(around()).toEqual(['Show joins', '4 hidden']);
  });

  it('is one save each, with the new value', async () => {
    await started(stage);
    expect(stage.asked).toEqual([READ]);
    turnSwitch();
    await settled();
    turnSwitch();
    await settled();
    expect(saves()).toEqual([{ joins: true }, { joins: false }]);
    expect(stage.asked).toHaveLength(3);
    expect(noticed()).toEqual([]);
  });

  it.each([['failed', because('failed')], ['unanswered', undefined]])('holds where its save gives `%s`, and the notice says so until the next turn', async (_kind, answer) => {
    stage.answers.save = answer;
    await started(stage);
    tell('stood', join('ada'));
    turnSwitch();
    await settled();
    expect(theSwitch().checked).toBe(true);
    expect(shown()).toEqual(['ada joined']);
    expect(noticed()).toEqual([['alert', NOT_KEPT]]);
    turnSwitch();
    expect(noticed()).toEqual([]);
    await settled();
    expect(noticed()).toEqual([['alert', NOT_KEPT]]);
  });

  it('leaves the word on a save to the turn after it', async () => {
    let fail: (value: unknown) => void = () => undefined;
    stage.answers.save = new Promise((reply) => { fail = reply; });
    await started(stage);
    turnSwitch();
    await settled();
    stage.answers.save = { ok: true, value: null };
    turnSwitch();
    fail(because('failed'));
    await settled();
    expect(noticed()).toEqual([]);
  });
});

describe('2. at the start', () => {
  it('an answer that says on shows the joins of the first `stood`, and is not saved', async () => {
    stage.answers.read = { ok: true, value: { joins: true } };
    await started(stage);
    tell('stood', join('ada'), say('bea', 'one'));
    expect(shown()).toEqual(['ada joined', 'bea one']);
    expect(theSwitch().checked).toBe(true);
    expect(stage.asked).toEqual([READ]);
  });

  it('none shows until the answer, and then those that stand', async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    await started(stage);
    tell('stood', join('ada'), say('bea', 'one'));
    expect(shown()).toEqual(['bea one']);
    expect(theSwitch().checked).toBe(false);
    answer({ ok: true, value: { joins: true } });
    await settled();
    expect(shown()).toEqual(['ada joined', 'bea one']);
    expect(theSwitch().checked).toBe(true);
    expect(stage.asked).toEqual([READ]);
  });

  it.each([['unanswered', undefined], ['failed', because('failed')], ['denied', because('denied')]])('with `%s` none shows, and nothing is said', async (_kind, answer) => {
    stage.answers.read = answer;
    await started(stage);
    tell('stood', join('ada'), say('bea', 'one'));
    expect(shown()).toEqual(['bea one']);
    expect(theSwitch().checked).toBe(false);
    expect(noticed()).toEqual([]);
  });

  it("the seller's own turn before the answer goes over what was kept", async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    await started(stage);
    tell('stood', join('ada'));
    turnSwitch();
    turnSwitch();
    answer({ ok: true, value: { joins: true } });
    await settled();
    expect(theSwitch().checked).toBe(false);
    expect(saves()).toEqual([{ joins: true }, { joins: false }]);
  });

  it('an answer that comes after the life has ended does nothing', async () => {
    let answer: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((reply) => { answer = reply; });
    screen(stage.another().life, new URL(location.href));
    const { life, end } = stage.another();
    quietChat(life, new URL(location.href));
    const box = theSwitch();
    end();
    answer({ ok: true, value: { joins: true } });
    await vi.advanceTimersByTimeAsync(0);
    expect(box.checked).toBe(false);
  });
});
