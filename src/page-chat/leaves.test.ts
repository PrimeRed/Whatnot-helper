// Acceptance line 7 of docs/modules/page-chat.md: it leaves with its
// life, leaves nothing, and changes nothing.
import { describe, expect, it, vi } from 'vitest';
import { type Chat, read } from '@/page-chat';
import { whole } from '@/page-health';
import { countObservers, hearChat, line, putChat, short, turn, useStage } from './stand-ins.testing';

const stage = useStage();

describe('7. it leaves', () => {
  it.each<[string, (made: { end: () => void; stop: () => void }) => void]>([
    ['the function that `read` gave back is called', ({ stop }) => {
      stop();
      stop();
    }],
    ['the life has ended', ({ end }) => {
      end();
    }],
  ])('and tells nothing once %s, with nothing left set', async (_, leave) => {
    const observers = countObservers(MutationObserver);
    const { lines } = putChat(line('ada', 'one'));
    const { life, end } = stage.another();
    const timers = vi.getTimerCount();
    const { events, stop } = hearChat(life);
    expect(whole('chat')).toBe(true);
    expect(observers.observing.size).toBe(2);
    lines.append(line('ada', 'on its way'));
    leave({ end, stop });
    lines.append(line('ada', 'two'));
    await turn();
    vi.advanceTimersByTime(5000);
    expect(events).toHaveLength(1);
    expect(whole('chat')).toBe(false);
    expect(observers.observing.size).toBe(0);
    expect(vi.getTimerCount()).toBeLessThanOrEqual(timers);
  });

  it('for the one whose life ended alone: the other hears on', async () => {
    const { lines } = putChat(line('ada', 'one'));
    const first = stage.another();
    const { events } = hearChat(first.life);
    const second = hearChat(stage.life);
    first.end();
    expect(whole('chat')).toBe(true);
    lines.append(line('ada', 'two'));
    await turn();
    expect(events).toHaveLength(1);
    expect(second.events.map(short)).toEqual([['stood', '1 one'], ['came', '2 two']]);
  });

  it('where the first word ends the life of the only listener', () => {
    const observers = countObservers(MutationObserver);
    putChat(line('ada', 'one'));
    const { life, end } = stage.another();
    const hear = vi.fn(end);
    read(life, hear);
    expect(hear).toHaveBeenCalledTimes(1);
    expect(whole('chat')).toBe(false);
    expect(observers.observing.size).toBe(0);
  });

  it('and is there again for the next listener, from 1 on', () => {
    putChat(line('ada', 'one'));
    hearChat(stage.life).stop();
    expect(hearChat(stage.life).events.map(short)).toEqual([['stood', '1 one']]);
  });

  it('and sets nothing on a life that is over', () => {
    const observers = countObservers(MutationObserver);
    putChat(line('ada', 'one'));
    const { life, end } = stage.another();
    end();
    const { events, stop } = hearChat(life);
    stop();
    expect(events).toEqual([]);
    expect(whole('chat')).toBe(false);
    expect(observers.set).toEqual([]);
  });
});

describe('7. a listener that throws', () => {
  it('keeps the lines from no other, and each throw is an error of its own', async () => {
    const { lines } = putChat(line('ada', 'one'));
    const faults: Error[] = [];
    const heard: Chat[] = [];
    read(stage.life, (event) => {
      heard.push(event);
      const fault = new Error(`at ${event.kind}`);
      faults.push(fault);
      throw fault;
    });
    const { events } = hearChat(stage.another().life);
    lines.append(line('ada', 'two'));
    await turn();
    lines.append(line('ada', 'three'));
    await turn();
    const all = [['stood', '1 one'], ['came', '2 two'], ['came', '3 three']];
    expect(heard.map(short)).toEqual(all);
    expect(events.map(short)).toEqual(all);
    expect(whole('chat')).toBe(true);
    expect(faults).toHaveLength(3);
    expect(stage.errors()).toEqual(faults);
  });
});

describe('7. a listener that sets another as it hears', () => {
  it('has every event reach each of them once, in order', async () => {
    const { lines } = putChat(line('ada', 'one'));
    let inner: ReturnType<typeof hearChat> | undefined;
    const events: Chat[] = [];
    read(stage.life, (event) => {
      events.push(event);
      if (event.kind !== 'came' || inner !== undefined) return;
      lines.append(line('ada', 'three'));
      inner = hearChat(stage.another().life);
    });
    const last = hearChat(stage.another().life);
    lines.append(line('ada', 'two'));
    await turn();
    const all = [['stood', '1 one'], ['came', '2 two'], ['came', '3 three']];
    expect(events.map(short)).toEqual(all);
    expect(last.events.map(short)).toEqual(all);
    expect(inner?.events.map(short)).toEqual([['stood', '1 one', '2 two', '3 three']]);
  });
});

describe('7. it changes nothing', () => {
  it("through a whole round, the page sees no change but the test's", async () => {
    const seen: MutationRecord[] = [];
    const observer = new MutationObserver((changes) => seen.push(...changes));
    const { chat, lines } = putChat(line('ada', 'one'));
    observer.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    const { events, stop } = hearChat(stage.life);
    const two = line('ada', 'two');
    lines.append(two);
    await turn();
    chat.remove();
    await turn();
    vi.advanceTimersByTime(5000);
    document.body.append(chat);
    await turn();
    vi.advanceTimersByTime(1000);
    stop();
    await turn();
    observer.disconnect();
    expect(events.map(({ kind }) => kind)).toEqual(['stood', 'came', 'stood']);
    expect(seen.map(({ type, target, addedNodes, removedNodes }) => [type, target, [...addedNodes], [...removedNodes]])).toEqual([
      ['childList', lines, [two], []],
      ['childList', document.body, [], [chat]],
      ['childList', document.body, [chat], []],
    ]);
  });
});
