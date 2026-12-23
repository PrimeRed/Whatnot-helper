// Acceptance line 2 of docs/modules/lifecycle.md: what is left of a
// copy of the script once its extension has reloaded. Nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { move, OWN, Page, run, THINGS } from './stand-ins.testing';

let page: Page;
let stops: (() => void)[];

/** Loads the script as Chrome does: a copy of its own, with the extension's id. */
async function load(chrome: object) {
  vi.resetModules();
  vi.stubGlobal('chrome', chrome);
  const { start } = await import('@/lifecycle');
  const started = run(start);
  stops.push(started.stop);
  return started;
}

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

describe.each(THINGS)('2. after a reload, $name', ({ set, happen }) => {
  it('is gone at the first thing that happens', async () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    const runtime: { id?: string } = { id: 'helper' };
    const { life, lives } = await load({ runtime });
    life.atEnd(end);
    set(life, page, handler);
    delete runtime.id;
    await happen(page);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(0);
    await happen(page);
    move('/show/2');
    vi.advanceTimersByTime(5000);
    expect(end).toHaveBeenCalledOnce();
    expect(lives).toHaveLength(1);
  });

  it('is gone within a second in which nothing happens', async () => {
    const [handler, end] = [vi.fn(), vi.fn()];
    const runtime: { id?: string } = { id: 'helper' };
    const { life, lives } = await load({ runtime });
    life.atEnd(end);
    set(life, page, handler, 5000);
    delete runtime.id;
    vi.advanceTimersByTime(1000);
    expect(end).toHaveBeenCalledOnce();
    expect(page.set()).toBe(0);
    await happen(page);
    vi.advanceTimersByTime(5000);
    expect(handler).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledOnce();
    expect(lives).toHaveLength(1);
  });

  it('calls the new copy alone', async () => {
    const [old, fresh] = [vi.fn(), vi.fn()];
    const runtime: { id?: string } = { id: 'helper' };
    set((await load({ runtime })).life, page, old);
    delete runtime.id;
    set((await load({ runtime: { id: 'helper' } })).life, page, fresh);
    await happen(page);
    expect(old).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledOnce();
  });
});

describe('2. after a reload', () => {
  it('starts no life in the old copy when the page has moved too', async () => {
    const runtime: { id?: string } = { id: 'helper' };
    const { life, lives } = await load({ runtime });
    delete runtime.id;
    move('/show/2');
    page.navigation.dispatchEvent(new Event('currententrychange'));
    expect(life.ended).toBe(true);
    expect(lives).toHaveLength(1);
    expect(page.set()).toBe(0);
  });

  it('starts no life where the extension goes while the old one ends', async () => {
    const runtime: { id?: string } = { id: 'helper' };
    const { life, lives } = await load({ runtime });
    life.atEnd(() => delete runtime.id);
    move('/show/2');
    vi.advanceTimersByTime(1000);
    expect(lives).toHaveLength(1);
    expect(page.set()).toBe(0);
  });
});

describe('2. where there was no extension at the start', () => {
  it.each([
    ['no word of Chrome', undefined],
    ['no runtime', {}],
    ['no id', { runtime: {} }],
  ])('ends nothing for the lack of one: %s', async (_what, chrome) => {
    const { life } = await load(chrome as object);
    const handler = vi.fn();
    life.every(1000, handler);
    vi.advanceTimersByTime(3000);
    expect(handler).toHaveBeenCalledTimes(3);
    expect(life.ended).toBe(false);
    expect(page.set()).toBe(OWN + 1);
  });
});
