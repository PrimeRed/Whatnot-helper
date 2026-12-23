// Acceptance line 6 of docs/modules/page-health.md: it reads Whatnot's
// page and changes nothing in it.
import { describe, expect, it, vi } from 'vitest';
import { need, whole } from '@/page-health';
import { byRole, CHAT_OFF, hearHealth, put, turn, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

describe('6. it changes nothing', () => {
  it("through a part's whole round, the page sees no change but the test's", async () => {
    const seen: MutationRecord[] = [];
    const observer = new MutationObserver((changes) => seen.push(...changes));
    observer.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    const { events } = hearHealth(stage.life);

    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(1000);
    const place = put('log');
    vi.advanceTimersByTime(1000);
    expect(whole('chat')).toBe(true);
    await turn();
    place.remove();
    await turn();
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF]);
    document.body.append(place);
    await turn();
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([WELL, CHAT_OFF, WELL]);

    await turn();
    observer.disconnect();
    expect(seen.map(({ type, target, addedNodes, removedNodes }) => [type, target, [...addedNodes], [...removedNodes]])).toEqual([
      ['childList', document.body, [place], []],
      ['childList', document.body, [], [place]],
      ['childList', document.body, [place], []],
    ]);
  });
});
