// Acceptance lines 1 and 4 of docs/modules/lifecycle.md: what a move
// of the page ends, and what it starts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { move, OWN, Page, run, THINGS } from './stand-ins.testing';

let page: Page;
let stops: Stop[];

const begin = (place?: (address: URL) => string) => {
  const started = run(start, place);
  stops.push(started.stop);
  return started;
};

beforeEach(() => {
  history.replaceState(null, '', '/show/1');
  vi.useFakeTimers();
  page = new Page();
  stops = [];
});

afterEach(() => {
  for (const stop of stops) stop();
  vi.useRealTimers();
});

describe.each(THINGS)('1. after a move, $name', ({ set, happen }) => {
  it('is called while the page stays', async () => {
    const handler = vi.fn();
    set(begin().life, page, handler);
    await happen(page);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('is gone at the first thing that happens', async () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    const { life } = begin();
    life.atEnd(end);
    set(life, page, handler);
    move('/show/2');
    await happen(page);
    await happen(page);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(OWN);
  });

  it('is gone within a second in which nothing happens', async () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    const { life } = begin();
    life.atEnd(end);
    set(life, page, handler, 5000);
    move('/show/2');
    vi.advanceTimersByTime(1000);
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(OWN);
    await happen(page);
    vi.advanceTimersByTime(10_000);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
  });

  it("is gone at once on Chrome's word", async () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    const { life } = begin();
    life.atEnd(end);
    set(life, page, handler);
    move('/show/2');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(OWN);
    await happen(page);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
  });
});

describe('1. without a place given', () => {
  it.each(['/show/2', '/show/1?tab=chat', '/show/1#chat'])('a move to %s ends the life', (to) => {
    const { life } = begin();
    move(to);
    vi.advanceTimersByTime(1000);
    expect(life.ended).toBe(true);
  });

  it('a word of a move to the same address ends nothing', () => {
    const { life, lives } = begin();
    move('/show/1');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    expect(life.ended).toBe(false);
    expect(lives).toHaveLength(1);
  });

  it('says that the life is over as soon as the page has moved, and keeps to it', () => {
    const { life, lives } = begin();
    const handler = vi.fn();
    move('/show/2');
    expect(life.ended).toBe(true);
    life.listen(page.target, 'tick', handler);
    expect(page.target.size).toBe(0);
    move('/show/1');
    expect(life.ended).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(lives).toHaveLength(2);
  });
});

describe('4. after a move', () => {
  it('calls each at once, then again once with a new life and the new address', () => {
    const { lives } = begin();
    expect(lives.map(({ address }) => address.pathname)).toEqual(['/show/1']);
    move('/show/2');
    vi.advanceTimersByTime(5000);
    expect(lives.map(({ address }) => address.pathname)).toEqual(['/show/1', '/show/2']);
    expect(lives.map(({ life }) => life.ended)).toEqual([true, false]);
  });

  it('has ended the life before, and all that was set in it, first', () => {
    const seen: unknown[] = [];
    let before: Life | undefined;
    stops.push(start((life, address) => {
      seen.push([address.pathname, before?.ended, page.set()]);
      life.atEnd(() => seen.push(`${address.pathname} ends`));
      for (const { set } of THINGS) set(life, page, vi.fn());
      before = life;
    }));
    move('/show/2');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    expect(seen).toEqual([['/show/1', undefined, OWN], '/show/1 ends', ['/show/2', true, OWN]]);
  });

  it('starts one life where the end itself moves the page', () => {
    const { lives, life } = begin();
    life.atEnd(() => {
      move('/show/3');
      page.navigation.dispatchEvent(new Event('currententrychange'));
    });
    move('/show/2');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    expect(lives.map(({ address }) => address.pathname)).toEqual(['/show/1', '/show/3']);
  });

  it('starts no life where the end itself stops it', () => {
    const { lives, life, stop } = begin();
    life.atEnd(stop);
    move('/show/2');
    vi.advanceTimersByTime(1000);
    expect(lives).toHaveLength(1);
    expect(page.set()).toBe(0);
  });

  const show = (address: URL) => address.pathname;

  it('ends and calls nothing for a move inside one place', async () => {
    const { life, lives } = begin(show);
    const handler = vi.fn();
    life.listen(page.target, 'tick', handler);
    move('/show/1?tab=chat');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    vi.advanceTimersByTime(1000);
    page.target.dispatchEvent(new Event('tick'));
    await Promise.resolve();
    expect(life.ended).toBe(false);
    expect(lives).toHaveLength(1);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('does both for a move to another place', () => {
    const { life, lives } = begin(show);
    move('/show/1?tab=chat');
    vi.advanceTimersByTime(1000);
    move('/show/2?tab=chat');
    vi.advanceTimersByTime(1000);
    expect(life.ended).toBe(true);
    expect(lives.map(({ address }) => address.pathname)).toEqual(['/show/1', '/show/2']);
  });

  it('leaves nothing set where place throws at the start', () => {
    expect(() => begin(() => {
      throw new Error('place');
    })).toThrow('place');
    expect(page.set()).toBe(0);
  });

  it('asks again where place throws after a move, and calls nothing in between', () => {
    let fails = false;
    const { lives, life } = begin((address) => {
      if (fails) throw new Error('place');
      return address.pathname;
    });
    const handler = vi.fn();
    life.every(100, handler);
    move('/show/2');
    fails = true;
    expect(() => vi.advanceTimersByTime(100)).toThrow('place');
    expect(() => vi.advanceTimersByTime(100)).toThrow('place');
    fails = false;
    vi.advanceTimersByTime(1000);
    expect(handler).not.toHaveBeenCalled();
    expect(lives.map(({ address }) => address.pathname)).toEqual(['/show/1', '/show/2']);
  });

  it('does nothing once it was stopped, and has nothing left set', () => {
    const { life, lives, stop } = begin();
    for (const { set } of THINGS) set(life, page, vi.fn());
    expect(page.set()).toBe(OWN + THINGS.length);
    stop();
    expect(life.ended).toBe(true);
    expect(page.set()).toBe(0);
    move('/show/2');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    vi.advanceTimersByTime(5000);
    stop();
    expect(lives).toHaveLength(1);
  });
});
