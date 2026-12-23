// Acceptance line 4 of docs/modules/page-health.md: it looks when it
// must, and no more.
import { describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { need, whole } from '@/page-health';
import { byRole, put, turn, useStage } from './stand-ins.testing';

const stage = useStage();

describe('4. when it looks', () => {
  it('within the call of `need`', () => {
    const place = put('log');
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    expect(each).toHaveBeenCalledOnce();
    expect(each.mock.calls[0]?.[0]).toEqual({ place });
  });

  it('no more than once a second on a busy page', async () => {
    put('log');
    const finders = ['log', 'main', 'textbox'].map((role) => vi.fn(byRole(role)));
    const [chat, video, post] = finders;
    if (!chat || !video || !post) throw new Error('three finders are needed');
    put('main');
    need(stage.life, 'chat', chat, vi.fn());
    need(stage.life, 'video', video, vi.fn());
    need(stage.life, 'post', post, vi.fn());
    for (let second = 0; second < 60; second += 1) {
      for (let line = 0; line < 10; line += 1) put('listitem', 'a line');
      await turn();
      vi.advanceTimersByTime(1000);
    }
    for (const finder of finders) {
      expect(finder.mock.calls.length).toBeLessThanOrEqual(61);
      expect(finder.mock.calls.length).toBeGreaterThanOrEqual(60);
    }
  });

  it.each<[string, (place: Element) => void]>([
    ['a role taken away', (place) => {
      place.removeAttribute('role');
    }],
    ["a text's own characters changed", (place) => {
      for (const text of place.childNodes) text.nodeValue = 'Offers';
    }],
  ])('within a second after %s, of which the page gives no word', async (_, change) => {
    const place = put('log', 'Chat');
    const lives: Life[] = [];
    const find = (page: Document) => ({ place: [...byRole('log')(page).place].filter((one) => one.textContent === 'Chat') });
    need(stage.life, 'chat', find, (_places, life) => lives.push(life));
    change(place);
    await turn();
    expect(lives.map((life) => life.ended)).toEqual([false]);
    vi.advanceTimersByTime(1000);
    expect(lives.map((life) => life.ended)).toEqual([true]);
  });

  it('within a call of `whole`', () => {
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    expect(whole('chat')).toBe(false);
    put('log');
    expect(whole('chat')).toBe(true);
    expect(each).toHaveBeenCalledOnce();
  });

  it("at the page's word, where no timer has run for a second", async () => {
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    const now = performance.now();
    vi.spyOn(performance, 'now').mockReturnValue(now + 2000);
    put('log');
    expect(each).not.toHaveBeenCalled();
    await turn();
    expect(each).toHaveBeenCalledOnce();
  });
});
