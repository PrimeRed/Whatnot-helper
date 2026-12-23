// Acceptance line 3 of docs/modules/lifecycle.md: every timer moves
// with a test's fake clock.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { move, run } from './stand-ins.testing';

let life: Life;
let stop: Stop;

beforeEach(() => {
  history.replaceState(null, '', '/show/1');
  vi.useFakeTimers();
  ({ life, stop } = run(start));
});

afterEach(() => {
  stop();
  vi.useRealTimers();
});

describe('3. under the fake clock', () => {
  it('after calls once at its time, and not before', () => {
    const handler = vi.fn();
    life.after(2500, handler);
    vi.advanceTimersByTime(2499);
    expect(handler).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(handler).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(10_000);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('every calls once for each stretch', () => {
    const handler = vi.fn();
    life.every(300, handler);
    vi.advanceTimersByTime(299);
    expect(handler).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(handler).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(900);
    expect(handler).toHaveBeenCalledTimes(4);
  });

  it('frame calls once at the next frame, with its time', () => {
    const handler = vi.fn();
    life.frame(handler);
    expect(handler).not.toHaveBeenCalled();
    vi.advanceTimersToNextFrame();
    expect(handler).toHaveBeenCalledExactlyOnceWith(performance.now());
    vi.advanceTimersToNextFrame();
    expect(handler).toHaveBeenCalledOnce();
  });

  it('the look once a second moves with it', () => {
    const end = vi.fn();
    life.atEnd(end);
    move('/show/2');
    vi.advanceTimersByTime(999);
    expect(end).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(end).toHaveBeenCalledOnce();
  });
});
