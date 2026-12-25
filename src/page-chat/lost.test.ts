// Acceptance line 4 of docs/modules/page-chat.md: where the chat cannot
// be found, `page-health` says so and nothing is given out.
import { describe, expect, it, vi } from 'vitest';
import { whole } from '@/page-health';
import { CHAT_OFF, hearChat, hearHealth, line, putChat, short, turn, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

describe('4. a chat that cannot be found', () => {
  it.each([
    ['none fits', 0],
    ['two fit', 2],
  ])('is off after five seconds where %s, and nothing is told', async (_, count) => {
    const chats = Array.from({ length: count }, () => putChat(line('ada', 'one')));
    const health = hearHealth(stage.life);
    const { events } = hearChat(stage.life);
    expect(whole('chat')).toBe(false);
    for (const { lines } of chats) lines.append(line('ada', 'two'));
    await turn();
    vi.advanceTimersByTime(4900);
    expect(health).toEqual([WELL]);
    vi.advanceTimersByTime(100);
    expect(health).toEqual([WELL, CHAT_OFF]);
    expect(events).toEqual([]);
  });

  it('gives nothing once it is out of the page, and is told anew when another is there', async () => {
    const { chat, lines } = putChat(line('ada', 'one'), line('ada', 'two'));
    const health = hearHealth(stage.life);
    const { events } = hearChat(stage.life);
    chat.remove();
    lines.append(line('ada', 'in the same turn'));
    await turn();
    lines.append(line('ada', 'later'));
    await turn();
    expect(whole('chat')).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(events.map(short)).toEqual([['stood', '1 one', '2 two']]);

    putChat(line('ada', 'one'), line('ada', 'two'), line('ada', 'three'));
    await turn();
    vi.advanceTimersByTime(1000);
    expect(events.map(short)).toEqual([
      ['stood', '1 one', '2 two'],
      ['stood', '3 one', '4 two', '5 three'],
    ]);
    vi.advanceTimersByTime(10_000);
    expect(health).toEqual([WELL]);
  });

  it('tells nothing to one that is set while it is lost, and both once it is back', async () => {
    const { chat } = putChat(line('ada', 'one'));
    const first = hearChat(stage.life);
    chat.remove();
    const second = hearChat(stage.another().life);
    expect(second.events).toEqual([]);
    await turn();
    document.body.append(chat);
    await turn();
    vi.advanceTimersByTime(1000);
    // The same element is back, and with it the lines' own numbers.
    expect(first.events.map(short)).toEqual([['stood', '1 one'], ['stood', '1 one']]);
    expect(second.events.map(short)).toEqual([['stood', '1 one']]);
  });
});
