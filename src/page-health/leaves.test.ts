// Acceptance line 5 of docs/modules/page-health.md: it leaves with the
// life, and leaves nothing.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { need, whole } from '@/page-health';
import { byRole, CHAT_OFF, hearHealth, put, turn, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

// The observers that observe. jsdom's own observer does the work.
const observing = new Set<object>();
beforeEach(() => {
  observing.clear();
  const Observer = MutationObserver;
  vi.stubGlobal('MutationObserver', class extends Observer {
    override observe(...how: Parameters<MutationObserver['observe']>) {
      observing.add(this);
      super.observe(...how);
    }
    override disconnect() {
      observing.delete(this);
      super.disconnect();
    }
  });
});

describe.each<[string, (made: { end: () => void; stop: () => void }) => void]>([
  ['the life given to `need` ends', ({ end }) => {
    end();
  }],
  ['the function `need` gave back is called', ({ stop }) => {
    stop();
    stop();
  }],
])('5. when %s', (_, leave) => {
  it("its reader's life has ended, and the part is not whole", () => {
    const { life, end } = stage.another();
    const lives: Life[] = [];
    put('log');
    const stop = need(life, 'chat', byRole('log'), (_places, given) => lives.push(given));
    expect(whole('chat')).toBe(true);
    leave({ end, stop });
    expect(lives.map((given) => given.ended)).toEqual([true]);
    expect(whole('chat')).toBe(false);
    expect(lives).toHaveLength(1);
  });

  it('the part is off no longer', () => {
    const { life, end } = stage.another();
    const { events } = hearHealth(stage.life);
    const stop = need(life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF]);
    leave({ end, stop });
    expect(events).toEqual([WELL, CHAT_OFF, WELL]);
  });

  it('nothing is left set, and a need set after is served', async () => {
    const { life, end } = stage.another();
    const timers = vi.getTimerCount();
    const find = vi.fn(byRole('log'));
    const stop = need(life, 'chat', find, vi.fn());
    const place = put('log');
    vi.advanceTimersByTime(1000);
    place.remove();
    await turn();
    expect(observing.size).toBe(1);
    leave({ end, stop });
    expect(observing.size).toBe(0);
    // The one timer less is that of the life's own `start`.
    end();
    expect(vi.getTimerCount()).toBe(timers - 1);
    find.mockClear();
    put('log');
    await turn();
    vi.advanceTimersByTime(60_000);
    expect(find).not.toHaveBeenCalled();

    const lives: Life[] = [];
    need(stage.life, 'chat', byRole('log'), (_places, given) => lives.push(given));
    expect(whole('chat')).toBe(true);
    document.querySelector('[role=log]')?.remove();
    await turn();
    put('log');
    vi.advanceTimersByTime(1000);
    expect(lives.map((given) => given.ended)).toEqual([true, false]);
  });
});

describe('5. a life that ends', () => {
  it('leaves the needs of another life served', async () => {
    const first = stage.another();
    const place = put('log');
    const lives: Life[] = [];
    need(first.life, 'video', byRole('main'), vi.fn());
    need(stage.life, 'chat', byRole('log'), (_places, given) => lives.push(given));
    first.end();
    place.remove();
    await turn();
    expect(lives.map((given) => given.ended)).toEqual([true]);
    put('log');
    vi.advanceTimersByTime(1000);
    expect(lives.map((given) => given.ended)).toEqual([true, false]);
  });

  it('takes its listeners of `health` with it, as the function given back does', () => {
    const { life, end } = stage.another();
    const [ended, stopped, stays] = [hearHealth(life), hearHealth(stage.life), hearHealth(stage.life)];
    need(stage.life, 'chat', byRole('log'), vi.fn());
    end();
    stopped.stop();
    vi.advanceTimersByTime(5000);
    expect(ended.events).toEqual([WELL]);
    expect(stopped.events).toEqual([WELL]);
    expect(stays.events).toEqual([WELL, CHAT_OFF]);
  });

  it('has nothing set in it once it is over', () => {
    const { life, end } = stage.another();
    end();
    const timers = vi.getTimerCount();
    const [find, each] = [vi.fn(byRole('log')), vi.fn()];
    put('log');
    need(life, 'chat', find, each);
    expect(find).not.toHaveBeenCalled();
    expect(hearHealth(life).events).toEqual([]);
    expect(whole('chat')).toBe(false);
    expect(observing.size).toBe(0);
    expect(vi.getTimerCount()).toBe(timers);
  });

  it('may have its reader set a need as it ends, with one watch for it', () => {
    const { life } = stage.another();
    put('log');
    const stop = need(life, 'chat', byRole('log'), (_places, given) => {
      given.atEnd(() => need(stage.life, 'video', byRole('log'), vi.fn()));
    });
    expect(observing.size).toBe(1);
    stop();
    expect(observing.size).toBe(1);
    expect(whole('video')).toBe(true);
  });

  it('may end as its reader is stopped, and `each` is not called for the element that came instead', () => {
    const { life, end } = stage.another();
    const place = put('log');
    const each = vi.fn((_: unknown, given: Life) => {
      given.atEnd(end);
    });
    need(life, 'chat', byRole('log'), each);
    place.replaceWith(put('log'));
    expect(whole('chat')).toBe(false);
    expect(each).toHaveBeenCalledOnce();
  });

  it('may end within `each`, and nothing goes on', () => {
    const { life, end } = stage.another();
    const { events } = hearHealth(stage.life);
    const lives: Life[] = [];
    put('log');
    need(life, 'chat', byRole('log'), (_places, given) => {
      lives.push(given);
      end();
    });
    expect(lives.map((given) => given.ended)).toEqual([true]);
    expect(whole('chat')).toBe(false);
    expect(observing.size).toBe(0);
    vi.advanceTimersByTime(20_000);
    expect(lives).toHaveLength(1);
    expect(events).toEqual([WELL]);
  });
});
