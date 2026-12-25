// Line 7 of docs/modules/questions.md: how many questions it holds, and
// which go as more come.
import { expect, it } from 'vitest';
import { count, focused, many, pressUndo, shown, started, tell, tick, tickOf, ticks, undo, useStage } from './stand-ins.testing';

const stage = useStage(document);

it('7. with some ticked, one more takes the oldest ticked one out', async () => {
  await started(stage);
  tell('stood', ...many(500));
  // The last ticked is the oldest of them: the one that goes is not
  // the one that was ticked first.
  for (let at = 30; at > 10; at -= 1) tick(`q${String(at)}?`);
  tell('came', ...many(1, 501));
  expect(count()).toBe('481 open');
  let back = 0;
  for (; undo(); back += 1) pressUndo();
  expect(back).toBe(19);
  expect(count()).toBe('500 open');
  expect(shown()).not.toContain('ada q11?');
  expect(shown()).toContain('ada q12?');
});

it('7. with none ticked, one more takes the oldest open one out, and the focus stays in the list', async () => {
  await started(stage);
  tell('stood', ...many(500));
  ticks()[0]?.focus();
  tell('came', ...many(1, 501));
  expect(count()).toBe('500 open');
  expect(shown()[0]).toBe('ada q2?');
  expect(shown().at(-1)).toBe('ada q501?');
  expect(focused()).toBe(tickOf(' q2?'));
});

it('7. a `stood` that brings more than there is room for opens none of those ticked', async () => {
  await started(stage);
  tell('stood', ...many(500, 3));
  tick(' q10?');
  tick(' q11?');
  tick(' q12?');
  tell('stood', ...many(502));
  expect(count()).toBe('499 open');
  expect(shown()).not.toContain('ada q10?');
  pressUndo();
  expect(shown()).toContain('ada q12?');
  expect(undo()).toBeUndefined();
});
