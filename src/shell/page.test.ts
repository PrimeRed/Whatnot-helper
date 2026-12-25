// Line 9 of docs/modules/shell.md: the page's script starts the parts
// with the place, and marks the page. On the real `lifecycle`.
//
// @vitest-environment-options { "url": "https://www.whatnot.com/dashboard/products" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Life } from '@/lifecycle';
import { type PagePart, startPage } from '@/shell';
import { ELSEWHERE, HELLO, NEXT_SHOW, NOTHING, REFUSED, settled, SHOW, standIn, UNANSWERED } from './stand-ins.testing';

// The root as a test finds it, with the mark read as any attribute.
const mark = () => document.documentElement.getAttribute('data-whatnot-helper');

const move = (to: string) => {
  history.pushState(null, '', to);
  // jsdom has no word of a move: the look once a second sees it.
  vi.advanceTimersByTime(1000);
};

let chrome: ReturnType<typeof standIn>;
let stop: () => void = () => undefined;
const run = (...parts: PagePart[]) => {
  stop = startPage(parts);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] });
  chrome = standIn();
  history.replaceState(null, '', ELSEWHERE);
});
afterEach(() => {
  stop();
  vi.useRealTimers();
});

describe('9. at a seller live address', () => {
  beforeEach(() => {
    history.replaceState(null, '', SHOW);
  });

  it("calls each part once, in the list's order, with a life and the address", () => {
    const called: [string, Life, string][] = [];
    const part = (name: string): PagePart => (life, show) => called.push([name, life, show.href]);
    run(part('first'), part('second'), part('third'));
    expect(called.map(([name, , href]) => [name, href])).toEqual([['first', SHOW], ['second', SHOW], ['third', SHOW]]);
    expect(called.every(([, life]) => !life.ended)).toBe(true);
  });

  it('sends one `shell.hello`, after the parts were started', async () => {
    const part = vi.fn<PagePart>(() => {
      expect(chrome.sendMessage).not.toHaveBeenCalled();
    });
    run(part);
    await settled();
    expect(part).toHaveBeenCalledOnce();
    expect(chrome.sendMessage.mock.calls).toEqual([[HELLO]]);
  });

  it('sets no mark before the answer has come', async () => {
    run();
    expect(mark()).toBeNull();
    await settled();
    expect(mark()).toBe('on');
  });

  it.each([
    ['on', 'an answer', NOTHING],
    ['alone', '`refused`', REFUSED],
    ['alone', '`unanswered`', UNANSWERED],
  ])('marks the page `%s` for %s', async (marked, _what, answer) => {
    chrome.sendMessage.mockResolvedValue(answer);
    run();
    await settled();
    expect(mark()).toBe(marked);
  });

  it('marks the page `alone` where Chrome fails the ask', async () => {
    chrome.sendMessage.mockRejectedValue(new Error('no one is there'));
    run();
    await settled();
    expect(mark()).toBe('alone');
  });

  it('starts the others when a part throws, and hands the error to the browser', async () => {
    // The `error` event of the script's own world.
    const seen: unknown[] = [];
    const see = (event: ErrorEvent) => {
      event.preventDefault();
      seen.push(event.error);
    };
    window.addEventListener('error', see);
    const fault = new Error('a fault of the part');
    const [before, after] = [vi.fn<PagePart>(), vi.fn<PagePart>()];
    run(before, () => { throw fault; }, after);
    await settled();
    window.removeEventListener('error', see);
    expect(before).toHaveBeenCalledOnce();
    expect(after).toHaveBeenCalledOnce();
    expect(seen).toEqual([fault]);
    expect(mark()).toBe('on');
  });
});

describe('9. at another address', () => {
  it('calls no part, sends nothing and sets no mark', async () => {
    const part = vi.fn<PagePart>();
    run(part);
    await settled();
    expect(part).not.toHaveBeenCalled();
    expect(chrome.sendMessage).not.toHaveBeenCalled();
    expect(mark()).toBeNull();
  });
});

describe('9. when the page moves', () => {
  const lives: { life: Life; href: string }[] = [];
  const kept: PagePart = (life, show) => lives.push({ life, href: show.href });
  beforeEach(() => {
    lives.length = 0;
  });

  it('to a show, the parts start there', async () => {
    run(kept);
    move(SHOW);
    await settled();
    expect(lives.map(({ href }) => href)).toEqual([SHOW]);
    expect(mark()).toBe('on');
  });

  it('within one show, nothing is called again and the mark stays', async () => {
    history.replaceState(null, '', SHOW);
    run(kept);
    await settled();
    move(`${SHOW}?tab=chat`);
    move(`${SHOW}#chat`);
    await settled();
    expect(lives.map(({ life }) => life.ended)).toEqual([false]);
    expect(chrome.sendMessage).toHaveBeenCalledOnce();
    expect(mark()).toBe('on');
  });

  it('to another show, the life ends and each part gets a new one', async () => {
    history.replaceState(null, '', SHOW);
    run(kept, kept);
    await settled();
    move(NEXT_SHOW);
    await settled();
    expect(lives.map(({ life, href }) => [href, life.ended])).toEqual([[SHOW, true], [SHOW, true], [NEXT_SHOW, false], [NEXT_SHOW, false]]);
    expect(chrome.sendMessage).toHaveBeenCalledTimes(2);
    expect(mark()).toBe('on');
  });

  it('away, the mark is gone, and so is what a part set through its life', async () => {
    history.replaceState(null, '', SHOW);
    const heard = vi.fn();
    run((life) => life.listen(window, 'resize', heard));
    await settled();
    window.dispatchEvent(new Event('resize'));
    expect(heard).toHaveBeenCalledOnce();
    expect(mark()).toBe('on');
    move(ELSEWHERE);
    await settled();
    window.dispatchEvent(new Event('resize'));
    expect(heard).toHaveBeenCalledOnce();
    expect(mark()).toBeNull();
  });

  it('away, an answer that comes after it sets no mark', async () => {
    history.replaceState(null, '', SHOW);
    let answer: (with_: unknown) => void = () => undefined;
    chrome.sendMessage.mockReturnValue(new Promise((reply) => { answer = reply; }));
    run();
    move(ELSEWHERE);
    // Not for a moment either: what is set and removed again is told too.
    const marked = vi.fn();
    const watch = new MutationObserver(marked);
    watch.observe(document.documentElement, { attributes: true });
    answer(NOTHING);
    await settled();
    watch.disconnect();
    expect(chrome.sendMessage).toHaveBeenCalledOnce();
    expect(marked).not.toHaveBeenCalled();
    expect(mark()).toBeNull();
  });

  it('is left alone once the stop was called: no mark, and no part is started', async () => {
    history.replaceState(null, '', SHOW);
    run(kept);
    await settled();
    stop();
    expect(mark()).toBeNull();
    move(NEXT_SHOW);
    await settled();
    expect(lives).toHaveLength(1);
  });
});

// The owner's first try, on a real show: the page threw out what it
// did not put there as it finished loading.
describe('9. the mark, when the page throws it out', () => {
  const second = () => {
    vi.advanceTimersByTime(1000);
  };
  /** Puts a new root in place of the old one, and gives the old one. */
  const renew = (fresh: Element = document.createElement('html')): Element => {
    const old = document.documentElement;
    fresh.replaceChildren(...old.childNodes);
    old.replaceWith(fresh);
    return old;
  };
  const cloned = () => document.documentElement.cloneNode() as Element;
  const bears = (root: Element) => root.hasAttribute('data-whatnot-helper');

  beforeEach(() => {
    history.replaceState(null, '', SHOW);
  });

  it.each([
    ['on', NOTHING],
    ['alone', REFUSED],
  ])('comes back within a second, on the same root and on a new one, as `%s`', async (marked, answer) => {
    chrome.sendMessage.mockResolvedValue(answer);
    run();
    await settled();
    document.documentElement.removeAttribute('data-whatnot-helper');
    second();
    expect(mark()).toBe(marked);
    const old = renew();
    expect(mark()).toBeNull();
    second();
    expect(mark()).toBe(marked);
    expect(bears(old)).toBe(false);
    expect(chrome.sendMessage).toHaveBeenCalledOnce();
  });

  it('comes back on a root that is put in some time after the old one was taken out', async () => {
    run();
    await settled();
    const old = document.documentElement;
    const fresh = document.createElement('html');
    fresh.append(...old.childNodes);
    old.remove();
    second();
    document.append(fresh);
    second();
    expect(mark()).toBe('on');
  });

  it('is gone from the old root, where the helper leaves while the page has none', async () => {
    const thrown = vi.fn((event: ErrorEvent) => {
      event.preventDefault();
    });
    window.addEventListener('error', thrown);
    run();
    await settled();
    const old = document.documentElement;
    old.remove();
    stop();
    document.append(old);
    window.removeEventListener('error', thrown);
    expect(thrown).not.toHaveBeenCalled();
    expect(mark()).toBeNull();
  });

  it('is not set anew while it stands', async () => {
    run();
    await settled();
    const changed = vi.fn();
    const watch = new MutationObserver(changed);
    watch.observe(document.documentElement, { attributes: true });
    second();
    second();
    await settled();
    watch.disconnect();
    expect(changed).not.toHaveBeenCalled();
    expect(mark()).toBe('on');
  });

  it('is gone from a new root after a move away, and does not come back', async () => {
    run();
    await settled();
    renew();
    second();
    expect(mark()).toBe('on');
    move(ELSEWHERE);
    expect(mark()).toBeNull();
    second();
    expect(mark()).toBeNull();
  });

  it('is gone from the old root and from a copy of it, where the helper leaves before it has looked', async () => {
    run();
    await settled();
    const old = renew(cloned());
    expect(mark()).toBe('on');
    stop();
    expect(mark()).toBeNull();
    expect(bears(old)).toBe(false);
  });
});
