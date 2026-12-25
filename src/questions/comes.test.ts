// Lines 1 and 6 of docs/modules/questions.md: which lines the list
// takes from what the chat tells, and what it says with none.
import { describe, expect, it } from 'vitest';
import { around, CHAT_OFF, count, EMPTY, focused, join, list, notice, place, pressUndo, rows, say, shown, started, tell, tellOff, tick, tickOf, undo, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('1. the lines that ask', () => {
  it('are in the list with who asked, and no other line is', async () => {
    await started(stage);
    tell('stood', say('ada', 'is it gold?'), say('bea', 'nice piece'), join('cleo'), notice('ready for the next one?'));
    expect(shown()).toEqual(['ada is it gold?']);
    tell('came', say('bea', 'how thick'), say('cleo', 'any box'), say('ada', 'wow'), say('dora', 'steel?'));
    expect(shown()).toEqual(['ada is it gold?', 'bea how thick', 'cleo any box', 'dora steel?']);
    expect(count()).toBe('4 open');
  });
});

describe('6. with no question', () => {
  it('has the list empty and without words before the first `stood`', async () => {
    await started(stage);
    expect(list().childNodes).toHaveLength(0);
    expect(around()).toEqual(['Questions', '0 open']);
  });

  it('says so after a `stood` with no line that asks, until the first question, and again with all ticked', async () => {
    await started(stage);
    tell('stood', say('ada', 'nice piece'));
    expect(shown()).toEqual([EMPTY]);
    tell('came', say('ada', 'wow'));
    expect(shown()).toEqual([EMPTY]);
    tell('came', say('ada', 'gold?'));
    expect(shown()).toEqual(['ada gold?']);
    tick('gold?');
    expect(shown()).toEqual([EMPTY]);
  });
});

describe('6. a question that is held', () => {
  /** One question open and one ticked. */
  async function two(): Promise<void> {
    await started(stage);
    tell('stood', say('ada', 'gold?'), say('bea', 'steel?'));
    tick('steel?');
  }

  it('is that question at a later `stood`: the open one a single row, the ticked one ticked', async () => {
    await two();
    const [row] = rows();
    tell('stood', say('ada', 'gold?'), say('bea', 'steel?'), say('cleo', 'any box'));
    expect(shown()).toEqual(['ada gold?', 'cleo any box']);
    expect(rows()[0]).toBe(row);
    pressUndo();
    expect(shown()).toEqual(['ada gold?', 'bea steel?', 'cleo any box']);
  });

  it('stays at a later `stood` where it stands no longer', async () => {
    await two();
    tell('stood', say('cleo', 'any box'));
    expect(shown()).toEqual(['ada gold?', 'cleo any box']);
  });

  it('is one row where it is asked again while it is open, and another where another asks it', async () => {
    await two();
    tell('came', say('ada', 'gold?'), say('ada', 'gold?'));
    expect(shown()).toEqual(['ada gold?']);
    tell('came', say('cleo', 'gold?'));
    expect(shown()).toEqual(['ada gold?', 'cleo gold?']);
  });

  it('is open anew at the foot where it is asked again after its tick, and `Undo` does not show', async () => {
    await two();
    tell('came', say('cleo', 'any box'), say('bea', 'steel?'));
    expect(shown()).toEqual(['ada gold?', 'cleo any box', 'bea steel?']);
    expect(undo()).toBeUndefined();
  });

  it('leaves the focus in the list where `Undo` had it and goes', async () => {
    await started(stage);
    tell('stood', say('bea', 'steel?'));
    tick('steel?');
    expect(focused()).toBe(undo());
    tell('came', say('bea', 'steel?'));
    expect(focused()).toBe(tickOf('steel?'));
  });
});

describe('6. while the chat is off', () => {
  it('the rows and the count stay, a tick ticks, and a line above the list says so until it is not', async () => {
    await started(stage);
    tell('stood', say('ada', 'gold?'), say('bea', 'steel?'));
    tellOff('video', 'chat');
    expect(shown()).toEqual(['ada gold?', 'bea steel?']);
    expect(around()).toEqual(['Questions', '2 open', CHAT_OFF]);
    const line = [...place().querySelectorAll('*')].find((element) => element.children.length === 0 && element.textContent === CHAT_OFF);
    expect(line?.compareDocumentPosition(list())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    tick('gold?');
    expect(shown()).toEqual(['bea steel?']);
    expect(count()).toBe('1 open');
    tellOff('video');
    expect(around()).toEqual(['Questions', '1 open', 'Undo']);
  });
});
