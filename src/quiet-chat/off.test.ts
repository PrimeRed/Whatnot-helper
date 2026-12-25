// Line 6 of docs/modules/quiet-chat.md: it says when the chat is off,
// and begins anew when it is back.
import { describe, expect, it } from 'vitest';
import { around, CHAT_OFF, EMPTY, join, list, notice, place, say, shown, started, tell, tellOff, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('6. with no line to show', () => {
  it('has the list empty and without words before the first `stood`', async () => {
    await started(stage);
    expect(list().childNodes).toHaveLength(0);
  });

  it('says so after a `stood` with no line, until the first line that shows', async () => {
    await started(stage);
    tell('stood');
    expect(shown()).toEqual([EMPTY]);
    tell('came', join('ada'));
    expect(shown()).toEqual([EMPTY]);
    tell('came', say('bea', 'one'));
    expect(shown()).toEqual(['bea one']);
  });

  it('says so with joins alone, while the switch is off', async () => {
    await started(stage);
    tell('stood', join('ada'));
    expect(shown()).toEqual([EMPTY]);
    turnSwitch();
    expect(shown()).toEqual(['ada joined']);
    turnSwitch();
    expect(shown()).toEqual([EMPTY]);
  });
});

describe('6. while the chat is off', () => {
  it('the lines and the count stay, and a line above the list says so until it is not', async () => {
    await started(stage);
    tell('stood', say('ada', 'one'), join('bea'));
    tellOff('video', 'chat');
    expect(shown()).toEqual(['ada one']);
    expect(around()).toEqual(['Show joins', '1 hidden', CHAT_OFF]);
    const line = [...place().querySelectorAll('*')].find((element) => element.children.length === 0 && element.textContent === CHAT_OFF);
    expect(line?.compareDocumentPosition(list())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    tellOff('video');
    expect(around()).toEqual(['Show joins', '1 hidden']);
  });

  it('another part that is off is not said here', async () => {
    await started(stage);
    tellOff('video');
    expect(around()).toEqual(['Show joins', '0 hidden']);
  });
});

it('6. after a second `stood` the list is what stands then, and the count that of its joins', async () => {
  await started(stage);
  tell('stood', say('ada', 'one'), join('bea'), join('cleo'));
  tell('came', say('ada', 'two'), join('dora'));
  tell('stood', say('ada', 'two'), join('dora'), notice('three'));
  expect(shown()).toEqual(['ada two', 'three']);
  expect(around()).toEqual(['Show joins', '1 hidden']);
});
