// Acceptance line 1 of docs/modules/page-chat.md: each line is given
// out once, in order, with its kind.
import { describe, expect, it } from 'vitest';
import { hearChat, join, line, other, putChat, short, turn, useStage } from './stand-ins.testing';

const stage = useStage();

describe('1. the lines of the chat', () => {
  it('are told as they stand, within `read`, numbered from 1', () => {
    putChat(line('ada', 'good evening'), join('ben'), other('Parcels travel together'));
    const { events } = hearChat(stage.life);
    expect(events).toEqual([
      {
        kind: 'stood',
        lines: [
          { n: 1, kind: 'say', who: 'ada', text: 'good evening' },
          { n: 2, kind: 'join', who: 'ben' },
          { n: 3, kind: 'notice', text: 'Parcels travel together' },
        ],
      },
    ]);
  });

  it('are an empty list where none stands, and the first that come are new', async () => {
    const { lines } = putChat();
    const { events } = hearChat(stage.life);
    lines.append(line('ada', 'first'));
    await turn();
    expect(events.map(short)).toEqual([['stood'], ['came', '1 first']]);
  });

  it('come a turn later, together and in order, with the white space folded', async () => {
    const { lines } = putChat(line('ada', 'one'), line('ada', 'two'), line('ada', 'three'));
    const { events } = hearChat(stage.life);
    lines.append(line(' ben ', '  is it\n\n  old?\t'), line(' cleo\n', ' joined  👋 '));
    lines.append(other('  the next\n one  '));
    expect(events).toHaveLength(1);
    await turn();
    expect(events.slice(1)).toEqual([
      {
        kind: 'came',
        lines: [
          { n: 4, kind: 'say', who: 'ben', text: 'is it old?' },
          { n: 5, kind: 'join', who: 'cleo' },
          { n: 6, kind: 'notice', text: 'the next one' },
        ],
      },
    ]);
  });

  it('are told to one that is set later as they stand, with the same numbers, and then as to the first', async () => {
    const { lines } = putChat(line('ada', 'one'));
    const first = hearChat(stage.life);
    lines.append(line('ada', 'two'));
    await turn();
    const second = hearChat(stage.another().life);
    expect(second.events.map(short)).toEqual([['stood', '1 one', '2 two']]);
    lines.append(line('ada', 'three'));
    await turn();
    expect(first.events.map(short)).toEqual([['stood', '1 one'], ['came', '2 two'], ['came', '3 three']]);
    expect(second.events.map(short)).toEqual([['stood', '1 one', '2 two'], ['came', '3 three']]);
  });

  it('are told once to each, where one is set in the turn in which a line came', async () => {
    const { lines } = putChat(line('ada', 'one'));
    const first = hearChat(stage.life);
    lines.append(line('ada', 'two'));
    const second = hearChat(stage.another().life);
    lines.append(line('ada', 'three'));
    await turn();
    expect(first.events.map(short)).toEqual([['stood', '1 one'], ['came', '2 two'], ['came', '3 three']]);
    expect(second.events.map(short)).toEqual([['stood', '1 one', '2 two'], ['came', '3 three']]);
  });

  it('come back the same from a structured clone', async () => {
    const { lines } = putChat(line('ada', 'one'), join('ben'), other('three'));
    const { events } = hearChat(stage.life);
    lines.append(line('ada', 'four'), join('ben'), other('six'));
    await turn();
    expect(events).toHaveLength(2);
    expect(structuredClone(events)).toEqual(events);
  });
});
