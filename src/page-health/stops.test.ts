// Acceptance line 2 of docs/modules/page-health.md: a reader that
// cannot find its place stops, and does not guess.
import { describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { need, whole } from '@/page-health';
import { byRole, CHAT_OFF, hearHealth, put, turn, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

describe('2. a place that is not found once', () => {
  it('none that fits: `each` is not called', () => {
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    vi.advanceTimersByTime(10_000);
    expect(whole('chat')).toBe(false);
    expect(each).not.toHaveBeenCalled();
  });

  it('two that fit: `each` is not called', () => {
    put('log');
    put('log');
    const each = vi.fn();
    need(stage.life, 'chat', byRole('log'), each);
    vi.advanceTimersByTime(10_000);
    expect(whole('chat')).toBe(false);
    expect(each).not.toHaveBeenCalled();
  });

  it('one of two places: `each` is not called', () => {
    put('log');
    const each = vi.fn();
    need(stage.life, 'chat', (page) => ({ lines: byRole('log')(page).place, box: byRole('textbox')(page).place }), each);
    vi.advanceTimersByTime(10_000);
    expect(whole('chat')).toBe(false);
    expect(each).not.toHaveBeenCalled();
  });

  it('a part with no need is not whole', () => {
    put('log');
    need(stage.life, 'chat', byRole('log'), vi.fn());
    expect(whole('chat')).toBe(true);
    expect(whole('video')).toBe(false);
  });
});

// A reader that sets a listener, an observer and a timer in its life.
function busyReader() {
  const calls = vi.fn();
  const lives: Life[] = [];
  const each = ({ place }: { place: Element }, life: Life) => {
    lives.push(life);
    life.listen(place, 'tick', calls);
    life.watch(document, { childList: true, subtree: true }, calls);
    life.every(200, calls);
  };
  return { calls, lives, each };
}

describe('2. a place that is lost', () => {
  it("has its reader stopped at the page's word", async () => {
    const place = put('log');
    const { calls, lives, each } = busyReader();
    need(stage.life, 'chat', byRole('log'), each);
    expect(lives.map((life) => life.ended)).toEqual([false]);
    place.remove();
    await turn();
    expect(lives.map((life) => life.ended)).toEqual([true]);
    place.dispatchEvent(new Event('tick'));
    put('note');
    await turn();
    vi.advanceTimersByTime(3000);
    expect(calls).not.toHaveBeenCalled();
    expect(whole('chat')).toBe(false);
  });

  it('has its reader stopped at the next look once a second one fits', async () => {
    const place = put('log');
    const { calls, lives, each } = busyReader();
    need(stage.life, 'chat', byRole('log'), each);
    put('log');
    vi.advanceTimersByTime(1000);
    expect(lives.map((life) => life.ended)).toEqual([true]);
    calls.mockClear();
    place.dispatchEvent(new Event('tick'));
    put('note');
    await turn();
    vi.advanceTimersByTime(3000);
    expect(calls).not.toHaveBeenCalled();
    expect(whole('chat')).toBe(false);
  });

  it('`whole` says no within its call', () => {
    const place = put('log');
    need(stage.life, 'chat', byRole('log'), vi.fn());
    expect(whole('chat')).toBe(true);
    place.remove();
    expect(whole('chat')).toBe(false);
    document.body.append(place);
    expect(whole('chat')).toBe(true);
    put('log');
    expect(whole('chat')).toBe(false);
  });

  it('`whole` says no to the reader that is being stopped, and starts nothing', () => {
    const place = put('log');
    const said: boolean[] = [];
    const order: string[] = [];
    need(stage.life, 'chat', byRole('log'), ({ place: { textContent } }, life) => {
      order.push(`each ${textContent}`);
      life.atEnd(() => order.push(`end ${textContent}`));
      life.atEnd(() => said.push(whole('chat')));
    });
    place.replaceWith(put('log', 'new'));
    expect(whole('chat')).toBe(true);
    expect(said).toEqual([false]);
    expect(order).toEqual(['each ', 'end ', 'each new']);
  });
});

// Gives one element, and breaks at the next.
function* halfway(fault: Error): Generator<Element> {
  yield document.body;
  throw fault;
}

describe('2. a reader that takes its own place out', () => {
  it('within `each` is stopped, and its part is off at five seconds', () => {
    const { events } = hearHealth(stage.life);
    put('log');
    const said: boolean[] = [];
    need(stage.life, 'chat', byRole('log'), ({ place }) => {
      said.push(whole('chat'));
      place.remove();
      said.push(whole('chat'));
    });
    expect(said).toEqual([true, false]);
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF]);
  });
});

describe('2. what throws', () => {
  const fault = new Error('of a reader');

  it('a finder that throws has found nothing, and the others are looked for', () => {
    const { last } = hearHealth(stage.life);
    const [each, other] = [vi.fn(), vi.fn()];
    need(
      stage.life,
      'chat',
      (): { place: Element[] } => {
        throw fault;
      },
      each,
    );
    need(stage.life, 'video', byRole('main'), other);
    expect(stage.errors()).toEqual([fault]);
    put('main');
    vi.advanceTimersByTime(1000);
    expect(other).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(4000);
    expect(last()).toEqual(CHAT_OFF);
    vi.advanceTimersByTime(10_000);
    expect(whole('chat')).toBe(false);
    expect(each).not.toHaveBeenCalled();
    expect(stage.errors()).toEqual([]);
  });

  it('a finder that throws while its places are read has found nothing', () => {
    need(
      stage.life,
      'chat',
      () => ({ place: halfway(fault) }),
      vi.fn(),
    );
    expect(stage.errors()).toEqual([fault]);
    expect(whole('chat')).toBe(false);
  });

  it('a finder that throws anew after its part was whole is told of anew', () => {
    put('log');
    let broke = true;
    const find = (page: Document) => {
      if (broke) throw fault;
      return byRole('log')(page);
    };
    need(stage.life, 'chat', find, vi.fn());
    expect(stage.errors()).toEqual([fault]);
    broke = false;
    expect(whole('chat')).toBe(true);
    broke = true;
    expect(whole('chat')).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(stage.errors()).toEqual([fault]);
  });

  it('`each` that throws has its life ended, and is not called for the same elements', async () => {
    const { events } = hearHealth(stage.life);
    const place = put('log');
    const lives: Life[] = [];
    const each = vi.fn((_: unknown, life: Life) => {
      lives.push(life);
      throw fault;
    });
    need(stage.life, 'chat', byRole('log'), each);
    expect(lives.map((life) => life.ended)).toEqual([true]);
    expect(stage.errors()).toEqual([fault]);
    expect(whole('chat')).toBe(false);
    vi.advanceTimersByTime(4900);
    expect(events).toEqual([WELL]);
    vi.advanceTimersByTime(100);
    expect(events).toEqual([WELL, CHAT_OFF]);
    place.remove();
    await turn();
    vi.advanceTimersByTime(1000);
    document.body.append(place);
    vi.advanceTimersByTime(1000);
    expect(each).toHaveBeenCalledOnce();
    expect(stage.errors()).toEqual([]);
  });
});

describe('2. a part with two needs', () => {
  it('is not whole, and is off at five seconds, while one of them has no place', () => {
    const { events } = hearHealth(stage.life);
    put('log');
    const [found, sought] = [vi.fn(), vi.fn()];
    need(stage.life, 'chat', byRole('log'), found);
    need(stage.life, 'chat', byRole('textbox'), sought);
    expect(whole('chat')).toBe(false);
    vi.advanceTimersByTime(4900);
    expect(events).toEqual([WELL]);
    vi.advanceTimersByTime(100);
    expect(events).toEqual([WELL, CHAT_OFF]);
    expect(sought).not.toHaveBeenCalled();
    put('textbox');
    expect(whole('chat')).toBe(true);
    expect(events).toEqual([WELL, CHAT_OFF, WELL]);
  });

  it('keeps the life of the one that is found, also where it set the other itself', () => {
    put('log');
    const lives: Life[] = [];
    need(stage.life, 'chat', byRole('log'), (_, life) => {
      lives.push(life);
      need(life, 'chat', byRole('textbox'), vi.fn());
    });
    vi.advanceTimersByTime(10_000);
    expect(whole('chat')).toBe(false);
    expect(lives.map((life) => life.ended)).toEqual([false]);
  });
});
