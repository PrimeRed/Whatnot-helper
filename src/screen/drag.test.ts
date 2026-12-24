// Line 11 of docs/modules/screen.md, as far as jsdom can tell: what is
// kept of a move of the video, when, and what follows where it cannot be.
import { describe, expect, it } from 'vitest';
import { because, DONE, keyOnVideo, lines, looks, middle, mouse, NOT_KEPT, pressKey, settled, started, swapSides, toHelper, useStage } from './stand-ins.testing';

const stage = useStage();
const saved = () => stage.asked.filter(({ kind }) => kind === 'store.save').map((asked) => asked['screen.look']);

function drag(by: number): void {
  mouse('pointerdown', 750);
  mouse('pointermove', 750 + by / 2);
  mouse('pointermove', 750 + by);
  mouse('pointerup', 750 + by);
}

describe('11. a move that could not be kept', () => {
  it.each([['failed', because('failed')], ['unanswered', undefined]])('holds all the same with `%s`, and the fault shows until the next', async (_kind, answer) => {
    stage.answers.save = answer;
    await started(stage);
    drag(100);
    await settled();
    expect(middle()).toBe(850);
    expect(lines()).toEqual([['alert', NOT_KEPT]]);
    // A press that moves nothing is no move.
    drag(3);
    expect(lines()).toEqual([['alert', NOT_KEPT]]);
    stage.answers.save = DONE;
    drag(-50);
    expect(lines()).toEqual([]);
    await settled();
    expect(lines()).toEqual([]);
    expect(middle()).toBe(800);
  });
});

describe('11. what is kept of a move', () => {
  it('is the share, once, as the mouse is let go', async () => {
    await started(stage);
    mouse('pointerdown', 750);
    for (const x of [760, 800, 850]) mouse('pointermove', x);
    expect(middle()).toBe(850);
    expect(saved()).toEqual([]);
    mouse('pointerup', 850);
    mouse('lostpointercapture', 850);
    expect(saved()).toEqual([looks('left', 0.6)]);
  });

  it('is nothing where it ends where it began', async () => {
    await started(stage);
    mouse('pointerdown', 750);
    mouse('pointermove', 800);
    mouse('pointermove', 750);
    mouse('pointerup', 750);
    expect(saved()).toEqual([]);
  });

  it("is the actions' share with the actions on the right, too", async () => {
    stage.answers.read = { ok: true, value: looks('right') };
    await started(stage);
    drag(100);
    expect(middle()).toBe(850);
    expect(saved()).toEqual([looks('right', 0.4)]);
  });

  it.each(['pointercancel', 'lostpointercapture'])('is where it was at a `%s`', async (type) => {
    await started(stage);
    mouse('pointerdown', 750);
    mouse('pointermove', 850);
    mouse(type, 0);
    mouse('pointermove', 700);
    expect(middle()).toBe(850);
    expect(saved()).toEqual([looks('left', 0.6)]);
  });

  it('is where it was, where the letting go was not heard', async () => {
    await started(stage);
    mouse('pointerdown', 750);
    mouse('pointermove', 850);
    mouse('pointermove', 700, { buttons: 0 });
    expect(middle()).toBe(850);
    expect(saved()).toEqual([looks('left', 0.6)]);
  });

  it('comes before what cuts it off: the switch, a swap, and the end of the life', async () => {
    const { end } = await started(stage);
    mouse('pointerdown', 750);
    mouse('pointermove', 850);
    pressKey();
    expect(saved()).toEqual([looks('left', 0.6), looks('left', 0.6, false)]);
    toHelper();
    stage.asked.length = 0;
    keyOnVideo('keydown', 'ArrowRight');
    swapSides();
    expect(saved()).toEqual([looks('left', 0.616), looks('right', 0.616)]);
    stage.asked.length = 0;
    keyOnVideo('keydown', 'ArrowRight');
    end();
    expect(saved()).toEqual([looks('right', 0.6)]);
  });

  it('waits for the answer of `store`, and goes over what was kept', async () => {
    let reply: (value: unknown) => void = () => undefined;
    stage.answers.read = new Promise((give) => { reply = give; });
    await started(stage);
    toHelper();
    mouse('pointerdown', 750);
    mouse('pointermove', 850);
    expect(saved()).toEqual([]);
    reply({ ok: true, value: looks('left', 0.4) });
    await settled();
    expect(saved()).toEqual([looks('left', 0.6)]);
    expect(middle()).toBe(850);
  });
});

describe('11. what moves nothing', () => {
  it.each([['another button', { button: 2, buttons: 2 }], ['a second finger', { isPrimary: false }]])('%s', async (_name, how) => {
    await started(stage);
    mouse('pointerdown', 750, how);
    mouse('pointermove', 850, how);
    expect(middle()).toBe(750);
  });

  it.each(['ctrlKey', 'altKey', 'shiftKey', 'metaKey'])('an arrow with %s', async (held) => {
    await started(stage);
    keyOnVideo('keydown', 'ArrowLeft', { [held]: true });
    expect(middle()).toBe(750);
  });

  it('a second finger while the first drags', async () => {
    await started(stage);
    mouse('pointerdown', 750, { pointerId: 1 });
    mouse('pointermove', 850, { pointerId: 1 });
    const second = { pointerId: 2, isPrimary: false };
    mouse('pointerdown', 700, second);
    for (const type of ['pointermove', 'pointerup', 'lostpointercapture', 'pointercancel']) mouse(type, 700, second);
    expect(middle()).toBe(850);
    expect(saved()).toEqual([]);
    mouse('pointermove', 800, { pointerId: 1 });
    mouse('pointerup', 800, { pointerId: 1 });
    expect(saved()).toEqual([looks('left', 0.55)]);
  });

  it('an arrow while the mouse drags', async () => {
    await started(stage);
    mouse('pointerdown', 750);
    mouse('pointermove', 850);
    keyOnVideo('keydown', 'ArrowLeft');
    keyOnVideo('keyup', 'ArrowLeft');
    expect(middle()).toBe(850);
    expect(saved()).toEqual([]);
  });
});

describe('11. by keys', () => {
  it('a held arrow is saved once, as it is let go', async () => {
    await started(stage);
    for (let press = 0; press < 5; press += 1) keyOnVideo('keydown', 'ArrowLeft', { repeat: press > 0 });
    expect(middle()).toBe(670);
    expect(saved()).toEqual([]);
    keyOnVideo('keyup', 'ArrowLeft');
    expect(saved()).toEqual([looks('left', 0.42)]);
  });

  it('one is saved, too, where the focus goes before the key is let go', async () => {
    await started(stage);
    keyOnVideo('keydown', 'ArrowLeft');
    mouse('blur', 0);
    expect(saved()).toEqual([looks('left', 0.484)]);
  });

  it('Enter puts it in the centre, and from there saves nothing', async () => {
    stage.answers.read = { ok: true, value: looks('left', 0.6) };
    await started(stage);
    for (let press = 0; press < 2; press += 1) {
      keyOnVideo('keydown', 'Enter');
      expect(middle()).toBe(750);
      keyOnVideo('keyup', 'Enter');
    }
    expect(saved()).toEqual([looks('left', 0.5)]);
  });
});
