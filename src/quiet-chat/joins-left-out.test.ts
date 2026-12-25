// Line 1 of docs/modules/quiet-chat.md: with joins hidden none is
// shown, and a count says how many were left out.
import { describe, expect, it } from 'vitest';
import { around, join, joins, notice, rows, say, shown, started, tell, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('1. with joins hidden', () => {
  it('the list holds the message and the notice, in order, and the count says one join', async () => {
    await started(stage);
    tell('stood', say('watchfan22', 'is the bezel original?'), join('osier_finch'), notice('The next one comes up shortly'));
    expect(shown()).toEqual(['watchfan22 is the bezel original?', 'The next one comes up shortly']);
    expect(around()).toEqual(['Show joins', '1 hidden']);
    expect([...(rows()[0]?.children ?? [])].map(({ textContent }) => textContent)).toEqual(['watchfan22', 'is the bezel original?']);
  });

  it('ten joins and a message more are one line more, and ten in the count', async () => {
    await started(stage);
    tell('stood', say('ada', 'one'), join('bea'), notice('two'));
    tell('came', ...joins(5), say('cleo', 'three'), ...joins(5));
    expect(shown()).toEqual(['ada one', 'two', 'cleo three']);
    expect(around()).toEqual(['Show joins', '11 hidden']);
  });

  it.each([
    [0, '0 hidden'],
    [1, '1 hidden'],
    [214, '214 hidden'],
    [1214, '1,214 hidden'],
  ])('with %i of them the count reads as Presentation has it', async (count, words) => {
    await started(stage);
    tell('stood', say('ada', 'one'), ...joins(count));
    expect(around()).toEqual(['Show joins', words]);
  });

  it('a message whose only word is `joined` shows', async () => {
    await started(stage);
    tell('stood', say('paperboat_sol', 'joined'));
    expect(shown()).toEqual(['paperboat_sol joined']);
    expect(around()).toEqual(['Show joins', '0 hidden']);
  });
});
