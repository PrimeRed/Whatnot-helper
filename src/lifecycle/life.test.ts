// Acceptance lines 5, 6 and 7 of docs/modules/lifecycle.md: one thing
// removed alone, a life that is over, and an end that is whole.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { OWN, Page, run, THINGS } from './stand-ins.testing';

let page: Page;
let life: Life;
let stop: Stop;

beforeEach(() => {
  history.replaceState(null, '', '/show/1');
  vi.useFakeTimers();
  page = new Page();
  ({ life, stop } = run(start));
});

afterEach(() => {
  stop();
  vi.useRealTimers();
});

describe.each(THINGS)('5. $name', ({ set, happen }) => {
  it('is removed alone, and once', async () => {
    const [gone, stays] = [vi.fn(), vi.fn()];
    const remove = set(life, page, gone);
    set(life, page, stays);
    remove();
    expect(page.set()).toBe(OWN + 1);
    remove();
    expect(page.set()).toBe(OWN + 1);
    await happen(page);
    expect(gone).not.toHaveBeenCalled();
    expect(stays).toHaveBeenCalledOnce();
  });
});

describe('5. one thing alone', () => {
  it('atEnd is taken back, and the rest stays', () => {
    const [gone, stays] = [vi.fn(), vi.fn()];
    const remove = life.atEnd(gone);
    life.atEnd(stays);
    remove();
    remove();
    stop();
    expect(gone).not.toHaveBeenCalled();
    expect(stays).toHaveBeenCalledOnce();
  });

  it('a part that is ended takes what was set in it and nothing else', () => {
    const [inPart, inLife] = [vi.fn(), vi.fn()];
    const part = life.part();
    part.atEnd(inPart);
    life.atEnd(inLife);
    for (const { set } of THINGS) {
      set(part, page, vi.fn());
      set(life, page, vi.fn());
    }
    part.end();
    part.end();
    expect(part.ended).toBe(true);
    expect(life.ended).toBe(false);
    expect(page.set()).toBe(OWN + THINGS.length);
    expect(inPart).toHaveBeenCalledOnce();
    expect(inLife).not.toHaveBeenCalled();
    stop();
    expect(inPart).toHaveBeenCalledOnce();
  });

  it('a life that ends takes its parts with it, and theirs', () => {
    const end = vi.fn();
    const inner = life.part().part();
    inner.atEnd(end);
    for (const { set } of THINGS) set(inner, page, vi.fn());
    stop();
    expect(inner.ended).toBe(true);
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(0);
  });

  it('an end goes in the reverse of the order things were set', () => {
    const order: string[] = [];
    life.atEnd(() => order.push('first'));
    life.part().atEnd(() => order.push('part'));
    life.atEnd(() => order.push('last'));
    stop();
    expect(order).toEqual(['last', 'part', 'first']);
  });

  it('nothing set in a life or its parts is called while it ends', () => {
    const [inPart, inLife] = [vi.fn(), vi.fn()];
    life.listen(page.target, 'tick', inLife);
    life.part().listen(page.target, 'tick', inPart);
    life.atEnd(() => page.target.dispatchEvent(new Event('tick')));
    stop();
    expect(inPart).not.toHaveBeenCalled();
    expect(inLife).not.toHaveBeenCalled();
  });
});

describe('5. while things are called and ended', () => {
  it('a thing that another removes is not called, though the browser had both to call', () => {
    const second = vi.fn();
    let remove: Stop = vi.fn();
    life.sized(page.node, () => {
      remove();
    });
    remove = life.sized(page.node, second);
    for (const handler of [...page.sizes.values()]) handler([]);
    expect(second).not.toHaveBeenCalled();
  });

  it('a handler of atEnd that another takes back is not called', () => {
    const first = vi.fn();
    const remove = life.atEnd(first);
    life.atEnd(remove);
    stop();
    expect(first).not.toHaveBeenCalled();
  });
});

describe('5. a listener', () => {
  it('that hears first is taken from the target', () => {
    const remove = life.listen(page.target, 'tick', vi.fn(), { capture: true });
    expect(page.set()).toBe(OWN + 1);
    remove();
    expect(page.set()).toBe(OWN);
  });

  it('that is asked for once is called once, and is gone', () => {
    const handler = vi.fn();
    life.listen(page.target, 'tick', handler, { once: true });
    page.target.dispatchEvent(new Event('tick'));
    expect(page.set()).toBe(OWN);
    page.target.dispatchEvent(new Event('tick'));
    expect(handler).toHaveBeenCalledOnce();
  });

  it('may ask to hear first, and is removed all the same', () => {
    const order: string[] = [];
    document.body.append(page.node);
    const remove = life.listen(document.body, 'click', () => order.push('capture'), { capture: true });
    life.listen(page.node, 'click', () => order.push('node'));
    page.node.click();
    remove();
    page.node.click();
    page.node.remove();
    expect(order).toEqual(['capture', 'node', 'node']);
  });

  it('may promise not to hold the event up', () => {
    life.listen(page.target, 'tick', (event) => {
      event.preventDefault();
    }, { passive: true });
    const event = new Event('tick', { cancelable: true });
    page.target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('5. an observer', () => {
  it('of what is in sight is given its options', () => {
    life.seen(page.node, vi.fn(), { threshold: 0.5 });
    expect(page.asked).toEqual([{ threshold: 0.5 }]);
  });

  it('is told what changed', async () => {
    const handler = vi.fn<(changes: MutationRecord[]) => void>();
    life.watch(page.node, { childList: true }, handler);
    page.node.append('a', 'b');
    await Promise.resolve();
    expect(handler.mock.calls.map(([changes]) => changes.map(({ type }) => type))).toEqual([['childList']]);
  });
});

describe('6. a life that is over', () => {
  const over = {
    'a life': () => {
      stop();
      return life;
    },
    'a part': () => {
      const part = life.part();
      part.end();
      return part;
    },
    'a part of a life that is over': () => {
      stop();
      return life.part();
    },
  };

  describe.each(Object.entries(over))('%s', (_what, make) => {
    it.each(THINGS)('sets no $name', async ({ set, happen }) => {
      const dead = make();
      const before = page.set();
      const handler = vi.fn();
      const remove = set(dead, page, handler);
      expect(page.set()).toBe(before);
      await happen(page);
      remove();
      expect(handler).not.toHaveBeenCalled();
    });

    it('calls the handler of atEnd at once', () => {
      const handler = vi.fn();
      make().atEnd(handler)();
      expect(handler).toHaveBeenCalledOnce();
    });

    it('gives a part that is over', () => {
      const handler = vi.fn();
      const part = make().part();
      expect(part.ended).toBe(true);
      part.atEnd(handler);
      expect(handler).toHaveBeenCalledOnce();
      part.end();
      expect(handler).toHaveBeenCalledOnce();
    });
  });
});

describe('7. an end is whole', () => {
  it('though a handler of atEnd throws', () => {
    const uncaught: unknown[] = [];
    const hear = (event: ErrorEvent) => {
      event.preventDefault();
      uncaught.push(event.error);
    };
    window.addEventListener('error', hear);
    const fault = new Error('the handler of atEnd');
    const [first, last] = [vi.fn(), vi.fn()];
    life.atEnd(first);
    for (const { set } of THINGS) set(life, page, vi.fn());
    life.atEnd(() => {
      throw fault;
    });
    for (const { set } of THINGS) set(life, page, vi.fn());
    life.atEnd(last);
    stop();
    window.removeEventListener('error', hear);
    expect(first).toHaveBeenCalledOnce();
    expect(last).toHaveBeenCalledOnce();
    expect(page.set()).toBe(0);
    expect(uncaught).toEqual([fault]);
  });
});
