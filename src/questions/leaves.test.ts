// Lines 3, 5 and 8 of docs/modules/questions.md, as far as jsdom can
// tell: nothing is kept, it has its place or does nothing, and it leaves
// nothing behind.
import { describe, expect, it } from 'vitest';
import { around, chatLives, fill, healthLives, list, many, place, pressUndo, questions, say, screen, settled, shown, started, tell, tellOff, tick, undo, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('3. at the next show', () => {
  it('nothing was asked of the background part, whatever was done', async () => {
    await started(stage);
    tell('stood', ...many(3));
    tick(' q2?');
    tell('came', say('ada', 'q2?'), say('bea', 'gold?'));
    tick('gold?');
    pressUndo();
    await settled();
    expect(shown()).toEqual(['ada q1?', 'ada q3?', 'ada q2?', 'bea gold?']);
    expect(stage.asked).toEqual([]);
  });

  it('the list is empty, and `Undo` does not show', async () => {
    const { end } = await started(stage);
    tell('stood', ...many(3));
    tick(' q2?');
    end();
    questions(stage.another().life, new URL(location.href));
    expect(list().childNodes).toHaveLength(0);
    expect(around()).toEqual(['Questions', '0 open']);
    expect(undo()).toBeUndefined();
  });
});

describe('5. where `fill` gives no place', () => {
  it('as `none`, nothing is read', () => {
    questions(stage.another().life, new URL(location.href));
    expect(chatLives()).toEqual([]);
    expect(healthLives()).toEqual([]);
  });

  it('as `taken`, nothing is read or drawn', async () => {
    screen(stage.another().life, new URL(location.href));
    expect(fill(stage.another().life, 'questions').ok).toBe(true);
    questions(stage.another().life, new URL(location.href));
    await settled();
    expect(chatLives()).toEqual([]);
    expect(place().childNodes).toHaveLength(0);
  });
});

describe('8. after its life has ended', () => {
  it('the place is empty and can be filled anew, and the lives it gave have ended', async () => {
    const { end } = await started(stage);
    tell('stood', ...many(2));
    // The first of these is `screen`'s own.
    expect(healthLives()).toHaveLength(2);
    expect(chatLives()).toHaveLength(1);
    end();
    expect(place().childNodes).toHaveLength(0);
    expect(chatLives()[0]?.ended).toBe(true);
    expect(healthLives()[1]?.ended).toBe(true);
    expect(fill(stage.another().life, 'questions').ok).toBe(true);
  });

  it('lines and words that are still handed on change nothing', async () => {
    const { end } = await started(stage);
    tell('stood', ...many(2));
    const drawn = place();
    const before = drawn.outerHTML;
    end();
    tell('came', ...many(1, 3));
    tell('stood');
    tellOff('chat');
    expect(drawn.outerHTML).toBe(before);
    expect(place().childNodes).toHaveLength(0);
  });
});
