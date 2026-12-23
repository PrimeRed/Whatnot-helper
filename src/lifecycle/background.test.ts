// Acceptance line 8 of docs/modules/lifecycle.md: the same module
// where there is no page, as in the background part.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Life, start } from '@/lifecycle';
import { Counted, Page, run, THINGS } from './stand-ins.testing';

const PAGE_ONLY = ['watch', 'sized', 'seen', 'frame', 'idle'];

let runtime: { id?: string };
let page: Page;
let started: ReturnType<typeof run>;
let life: Life;

beforeEach(() => {
  history.replaceState(null, '', '/background.js');
  vi.useFakeTimers();
  page = new Page();
  for (const name of [
    'document',
    'window',
    'navigation',
    'MutationObserver',
    'ResizeObserver',
    'IntersectionObserver',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'requestIdleCallback',
    'cancelIdleCallback',
  ]) vi.stubGlobal(name, undefined);
  runtime = { id: 'helper' };
  vi.stubGlobal('chrome', { runtime });
  started = run(start);
  life = started.life;
});

afterEach(() => {
  started.stop();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('8. where there is no page', () => {
  it('start calls each once', () => {
    vi.advanceTimersByTime(10_000);
    expect(started.lives.map(({ address }) => address.pathname)).toEqual(['/background.js']);
    expect(life.ended).toBe(false);
  });

  it('listen, after and every do as they do in a page', () => {
    const target = new Counted();
    const [heard, once, often] = [vi.fn(), vi.fn(), vi.fn()];
    const remove = life.listen(target, 'tick', heard);
    life.after(400, once);
    life.every(200, often);
    target.dispatchEvent(new Event('tick'));
    remove();
    target.dispatchEvent(new Event('tick'));
    vi.advanceTimersByTime(800);
    expect(heard).toHaveBeenCalledOnce();
    expect(once).toHaveBeenCalledOnce();
    expect(often).toHaveBeenCalledTimes(4);
  });

  it('atEnd and part do as they do in a page', () => {
    const [inPart, inLife] = [vi.fn(), vi.fn()];
    const part = life.part();
    part.atEnd(inPart);
    life.atEnd(inLife);
    part.end();
    expect(inPart).toHaveBeenCalledOnce();
    expect(inLife).not.toHaveBeenCalled();
    started.stop();
    expect(inLife).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('a reload ends the life at the first thing that happens', () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    life.atEnd(end);
    life.every(200, handler);
    delete runtime.id;
    vi.advanceTimersByTime(200);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
    expect(started.lives).toHaveLength(1);
  });

  it('a reload ends the life within a second in which nothing happens', () => {
    const end = vi.fn();
    life.atEnd(end);
    delete runtime.id;
    vi.advanceTimersByTime(1000);
    expect(end).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(THINGS.filter(({ name }) => PAGE_ONLY.includes(name)))('$name sets nothing and throws nothing', ({ set }) => {
    const handler = vi.fn();
    const before = page.set();
    const remove = set(life, page, handler);
    expect(page.set()).toBe(before);
    vi.advanceTimersByTime(5000);
    remove();
    started.stop();
    expect(handler).not.toHaveBeenCalled();
  });
});
