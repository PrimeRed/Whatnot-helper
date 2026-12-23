// Acceptance line 3 of docs/modules/page-health.md: when the page is
// whole again, the part comes back without a reload.
import { describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { need, whole } from '@/page-health';
import { byRole, CHAT_OFF, hearHealth, put, turn, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

describe('3. a part that comes back', () => {
  it('gets the new element and a new life within a second, on the same page', async () => {
    const { events } = hearHealth(stage.life);
    const address = location.href;
    const given: { place: Element; life: Life }[] = [];
    need(stage.life, 'chat', byRole('log'), ({ place }, life) => given.push({ place, life }));
    put('log').remove();
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF]);
    const place = put('log');
    await turn();
    vi.advanceTimersByTime(1000);
    expect(given.map((one) => one.place)).toEqual([place]);
    expect(events).toEqual([WELL, CHAT_OFF, WELL]);

    place.remove();
    await turn();
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF, WELL, CHAT_OFF]);
    const again = put('log');
    vi.advanceTimersByTime(1000);
    expect(given.map((one) => one.place)).toEqual([place, again]);
    expect(given.map((one) => one.life.ended)).toEqual([true, false]);
    expect(events).toEqual([WELL, CHAT_OFF, WELL, CHAT_OFF, WELL]);
    expect(location.href).toBe(address);
  });

  it('gets the same element again, where that is what came back', async () => {
    const place = put('log');
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    place.remove();
    await turn();
    document.body.append(place);
    vi.advanceTimersByTime(1000);
    expect(each).toHaveBeenCalledTimes(2);
  });

  it('has its life before ended first, where another element took the place in one turn', async () => {
    const { events } = hearHealth(stage.life);
    const order: string[] = [];
    const first = put('log', 'first');
    need(stage.life, 'chat', byRole('log'), ({ place: { textContent } }, life) => {
      order.push(`each ${textContent}`);
      life.atEnd(() => order.push(`end ${textContent}`));
    });
    first.remove();
    put('log', 'second');
    await turn();
    expect(order).toEqual(['each first', 'end first', 'each second']);
    vi.advanceTimersByTime(20_000);
    expect(events).toEqual([WELL]);
    expect(order).toHaveLength(3);
  });

  it('is tried again after `each` threw, once another element fits', () => {
    const { events } = hearHealth(stage.life);
    const fault = new Error('of a reader');
    const each = vi.fn<() => void>().mockImplementationOnce(() => {
      throw fault;
    });
    const first = put('log');
    need(stage.life, 'chat', byRole('log'), each);
    vi.advanceTimersByTime(6000);
    expect(stage.errors()).toEqual([fault]);
    first.replaceWith(put('log'));
    vi.advanceTimersByTime(1000);
    expect(each).toHaveBeenCalledTimes(2);
    expect(whole('chat')).toBe(true);
    expect(events).toEqual([WELL, CHAT_OFF, WELL]);
  });
});
