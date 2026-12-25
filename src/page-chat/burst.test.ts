// Acceptance line 3 of docs/modules/page-chat.md: a burst loses no line
// and does not slow the page.
import { describe, expect, it, vi } from 'vitest';
import { countObservers, hearChat, many, putChat, turn, useStage } from './stand-ins.testing';

const stage = useStage();
const upTo = (count: number) => Array.from({ length: count }, (_, at) => ({ n: at + 1, kind: 'say', who: 'ada', text: `line ${String(at + 1)}` }));

describe('3. a burst of lines', () => {
  it.each<[string, (lines: Element) => void]>([
    ['at once', (lines) => {
      lines.append(...many(500));
    }],
    ['one by one', (lines) => {
      for (const one of many(500)) lines.append(one);
    }],
  ])('added %s in a turn comes as one, whole and in order', async (_, add) => {
    const { lines } = putChat();
    const { events } = hearChat(stage.life);
    add(lines);
    await turn();
    expect(events.slice(1)).toEqual([{ kind: 'came', lines: upTo(500) }]);
  });

  it('through a busy minute is told once a turn, by two observers', async () => {
    const observers = countObservers(MutationObserver);
    const { lines } = putChat();
    const { events } = hearChat(stage.life);
    for (let second = 0; second < 60; second += 1) {
      lines.append(...many(10, second * 10 + 1));
      await turn();
      vi.advanceTimersByTime(1000);
    }
    const came = events.slice(1);
    expect(came).toHaveLength(60);
    expect(came.every(({ kind }) => kind === 'came')).toBe(true);
    expect(came.flatMap((event) => event.lines)).toEqual(upTo(600));
    expect(observers.set).toEqual([
      { target: document, what: { childList: true, subtree: true } },
      { target: lines, what: { childList: true } },
    ]);
  });
});
