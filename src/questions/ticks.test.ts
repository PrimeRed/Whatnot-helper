// Line 2 of docs/modules/questions.md: a tick takes a question off the
// list, `Undo` puts it back, and the count says how many are open.
import { expect, it } from 'vitest';
import { count, focused, pressUndo, say, shown, started, tell, tick, tickOf, undo, useStage } from './stand-ins.testing';

const stage = useStage(document);
const three = async (): Promise<void> => {
  await started(stage);
  tell('stood', say('ada', 'one?'), say('bea', 'two?'), say('cleo', 'three?'));
};

it('2. a tick takes its question off, the count is one less, and the focus goes to the next', async () => {
  await three();
  expect(count()).toBe('3 open');
  expect(undo()).toBeUndefined();
  tick('two?');
  expect(shown()).toEqual(['ada one?', 'cleo three?']);
  expect(count()).toBe('2 open');
  expect(focused()).toBe(tickOf('three?'));
  tick('three?');
  expect(focused()).toBe(tickOf('one?'));
  tick('one?');
  expect(count()).toBe('0 open');
  expect(undo()).toBeDefined();
  expect(focused()).toBe(undo());
});

it('2. `Undo` puts back the one ticked last, where it stood, and then the one before, until it is gone', async () => {
  await three();
  tick('two?');
  tick('one?');
  tell('came', say('dora', 'four?'));
  pressUndo();
  expect(shown()).toEqual(['ada one?', 'cleo three?', 'dora four?']);
  expect(focused()).toBe(tickOf('one?'));
  expect(undo()).toBeDefined();
  pressUndo();
  expect(shown()).toEqual(['ada one?', 'bea two?', 'cleo three?', 'dora four?']);
  expect(count()).toBe('4 open');
  expect(focused()).toBe(tickOf('two?'));
  expect(undo()).toBeUndefined();
});

it('2. a question that was put back is ticked like any other', async () => {
  await three();
  tick('two?');
  pressUndo();
  tick('two?');
  expect(shown()).toEqual(['ada one?', 'cleo three?']);
  pressUndo();
  expect(shown()).toEqual(['ada one?', 'bea two?', 'cleo three?']);
});
