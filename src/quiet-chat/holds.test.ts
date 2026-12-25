// Line 7 of docs/modules/quiet-chat.md: it holds no more than it says,
// and nothing of the chat is saved or sent (D3, D17).
import { describe, expect, it } from 'vitest';
import { around, join, joins, many, say, settled, shown, started, tell, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('7. it holds', () => {
  it('the last 1,000 messages, and the joins since the oldest of them', async () => {
    await started(stage);
    tell('stood', join('early'), ...many(1000));
    expect(shown()).toHaveLength(1000);
    tell('came', join('late'), say('ada', 'line 1001'));
    expect(shown()).toHaveLength(1000);
    expect(shown()[0]).toBe('ada line 2');
    turnSwitch();
    expect(shown()).toHaveLength(1001);
    expect(shown().slice(-2)).toEqual(['late joined', 'ada line 1001']);
    turnSwitch();
    expect(around()).toEqual(['Show joins', '2 hidden']);
  });

  it('the last 1,000 joins, and no message goes for a join', async () => {
    await started(stage);
    tell('stood', say('ada', 'first'), ...joins(1500));
    tell('came', ...joins(1499), join('last'));
    turnSwitch();
    expect(shown()).toHaveLength(1001);
    expect(shown()[0]).toBe('ada first');
    expect(shown()[1]).toBe('viewer501 joined');
    expect(shown().at(-1)).toBe('last joined');
  });
});

it('7. all that is asked is one read, and a save for each turn, with no word of a line in it', async () => {
  await started(stage);
  tell('stood', say('ada', 'a secret of ada'), join('bea'));
  turnSwitch();
  await settled();
  tell('came', say('ada', 'more'), join('cleo'));
  turnSwitch();
  await settled();
  expect(stage.asked).toEqual([
    { kind: 'store.read', item: 'quiet-chat.look' },
    { kind: 'store.save', 'screen.look': null, 'quiet-chat.look': { joins: true } },
    { kind: 'store.save', 'screen.look': null, 'quiet-chat.look': { joins: false } },
  ]);
});
