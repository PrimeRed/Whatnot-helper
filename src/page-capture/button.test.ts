// Lines 9 and 10 of docs/modules/page-capture.md, as far as jsdom can
// tell: what the lines say and for how long, and where the button
// stands. What Chromium alone can do is in e2e/page-capture/.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FindSeat, Seat } from '@/page-capture';
import { COPIED, FAILED, type Saved, standInForChrome, started, type Started, uncaught } from './button.testing';

const TEN_SECONDS = 10_000;

let saved: Saved[];
let running: Started[];
const run = (...how: Parameters<typeof started>): Started => {
  const one = started(...how);
  running.push(one);
  return one;
};

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 22, 18, 45, 30) });
  document.body.replaceChildren('a name');
  saved = standInForChrome();
  running = [];
});
afterEach(() => {
  for (const one of running) one.stop();
  vi.useRealTimers();
});

/** The helper's own elements at the page's root. */
const boxes = (): Element[] => [...document.documentElement.children].filter((element) => element !== document.head && element !== document.body);
const inBox = (selector: string): Element | null => boxes()[0]?.shadowRoot?.querySelector(selector) ?? null;
const line = (): string => inBox('[role="status"]')?.textContent ?? 'no place for a line';

/** A seat that the test made, and what was said in it. */
function aSeat() {
  const place = document.createElement('div');
  const ours = document.createElement('section');
  ours.append('the helper', place);
  document.body.append(ours);
  const said: { tone: string; line: string; back: number }[] = [];
  const seat: Seat = {
    place,
    say(tone, words) {
      const one = { tone, line: words, back: 0 };
      said.push(one);
      let up = true;
      return () => {
        if (up) one.back += 1;
        up = false;
      };
    },
    own: () => [ours],
  };
  return { seat, said, place, find: vi.fn<FindSeat>(() => seat) };
}

describe('9. the box says what happened', () => {
  it('has one button, `Capture`, and no line while it waits', () => {
    run();
    expect(boxes()).toHaveLength(1);
    expect(inBox('button')?.textContent).toBe('Capture');
    expect(line()).toBe('');
  });

  it('saves a copy without the box, and says so for ten seconds', async () => {
    run().press();
    expect(line()).toBe(COPIED);
    expect(saved.map(({ name }) => name)).toEqual(['whatnot-page-2026-12-22-184530.txt']);
    const text = (await saved[0]?.blob?.text()) ?? '';
    expect(text).toMatch(/^<!--\nA copy of Whatnot's seller page/);
    expect(text).toContain('Made by Whatnot-helper 0.1.0 on 2026-12-22 at 18:45');
    expect(text).toMatch(/-->\n<html>\n <head><\/head>\n <body>\n {2}Text 1\n <\/body>\n<\/html>\n$/);
    vi.advanceTimersByTime(TEN_SECONDS - 1);
    expect(line()).toBe(COPIED);
    vi.advanceTimersByTime(1);
    expect(line()).toBe('');
  });

  it('takes the line back at the next press, and gives the next one ten seconds of its own', () => {
    const { press } = run();
    press();
    vi.advanceTimersByTime(6000);
    press();
    expect(line()).toBe("Copy made: whatnot-page-2026-12-22-184536.txt. Look for it in Chrome's downloads. Nothing was sent anywhere.");
    vi.advanceTimersByTime(TEN_SECONDS - 1);
    expect(line()).not.toBe('');
    vi.advanceTimersByTime(1);
    expect(line()).toBe('');
  });

  it('where the answer is `unclean`, says that no copy was made, and hands Chrome nothing', () => {
    saved = standInForChrome(`sk-${'a'.repeat(16)}`);
    const faults = uncaught();
    run().press();
    expect(line()).toBe(FAILED);
    expect([saved, faults]).toEqual([[], []]);
  });

  it('when the making throws, says so until the next press, and hands the browser the error', () => {
    const faults = uncaught();
    const { press } = run();
    const real = Blob;
    vi.stubGlobal('Blob', undefined);
    press();
    expect(line()).toBe(FAILED);
    expect(faults).toEqual([expect.any(TypeError)]);
    expect(saved).toEqual([]);
    vi.advanceTimersByTime(TEN_SECONDS * 10);
    expect(line()).toBe(FAILED);
    vi.stubGlobal('Blob', real);
    press();
    expect(line()).toMatch(/^Copy made: /);
  });

  it('when the making throws as the mouse goes down, says so at the click', () => {
    const faults = uncaught();
    const { find, seat, said } = aSeat();
    const { down } = run(find);
    const fault = new Error('no element is given');
    vi.spyOn(seat, 'own').mockImplementationOnce(() => {
      throw fault;
    });
    const click = down();
    expect([said, saved]).toEqual([[], []]);
    click();
    expect(said).toEqual([{ tone: 'fault', line: FAILED, back: 0 }]);
    expect([saved, faults]).toEqual([[], [fault]]);
  });

  it("does nothing at a press that the page's script makes", () => {
    run();
    (inBox('button') as HTMLButtonElement).click();
    expect([saved, line()]).toEqual([[], '']);
  });

  it('comes back within a second where the page threw it out, each time', () => {
    run();
    const thrownOut = () => {
      boxes()[0]?.remove();
      vi.advanceTimersByTime(1000);
      return [boxes().length, inBox('button')?.textContent];
    };
    expect([thrownOut(), thrownOut()]).toEqual([[1, 'Capture'], [1, 'Capture']]);
  });

  it('leaves with the life, and does not come back', () => {
    run().stop();
    expect(boxes()).toEqual([]);
    vi.advanceTimersByTime(TEN_SECONDS);
    expect(boxes()).toEqual([]);
  });
});

describe('10. the button stands where it is told to', () => {
  it("is in the seat's place, with no box in the page", () => {
    const { find, place } = aSeat();
    run(find);
    expect([...place.children].map((element) => [element.localName, element.textContent])).toEqual([['button', 'Capture']]);
    expect(boxes()).toEqual([]);
  });

  it("asks for a seat once, with the part's life and the button's styles", () => {
    const { find, place } = aSeat();
    const { life, press } = run(find);
    press();
    expect(find.mock.calls).toEqual([[life, expect.any(String)]]);
    const [name = ''] = place.querySelector('button')?.classList ?? [];
    expect(find.mock.calls[0]?.[1]).toContain(`.${name}`);
  });

  it('has a copy said once, as news, and takes it back after ten seconds', () => {
    const { find, said } = aSeat();
    run(find).press();
    vi.advanceTimersByTime(TEN_SECONDS - 1);
    expect(said).toEqual([{ tone: 'news', line: COPIED, back: 0 }]);
    vi.advanceTimersByTime(1);
    expect(said).toEqual([{ tone: 'news', line: COPIED, back: 1 }]);
  });

  it('takes it back at the next press', () => {
    const { find, said } = aSeat();
    const { press } = run(find);
    press();
    press();
    expect(said.map(({ tone, back }) => [tone, back])).toEqual([['news', 1], ['news', 0]]);
  });

  it('has a failure said as a fault, and takes it back at the next press alone', () => {
    saved = standInForChrome(`sk-${'a'.repeat(16)}`);
    const { find, said } = aSeat();
    const { press } = run(find);
    press();
    vi.advanceTimersByTime(TEN_SECONDS * 10);
    expect(said).toEqual([{ tone: 'fault', line: FAILED, back: 0 }]);
    press();
    expect(said.map(({ tone, back }) => [tone, back])).toEqual([['fault', 1], ['fault', 0]]);
  });

  it("leaves out of the copy what the seat's `own` gives at the press", async () => {
    const { find, seat, place } = aSeat();
    const { press } = run(find);
    const later = document.createElement('aside');
    document.body.append(later);
    const [ours] = seat.own();
    seat.own = () => [ours ?? place, later];
    press();
    const text = (await saved[0]?.blob?.text()) ?? '';
    expect(text).toContain(' <body>\n  Text 1\n </body>');
  });

  it('stands in its box where the way gives no seat, with the same lines', () => {
    const find = vi.fn(() => undefined);
    const { press } = run(find);
    expect(find).toHaveBeenCalledOnce();
    expect(inBox('button')?.textContent).toBe('Capture');
    press();
    expect(line()).toBe(COPIED);
  });

  it("leaves the seat's place empty when the life ends", () => {
    const { find, place } = aSeat();
    const { press, stop } = run(find);
    press();
    stop();
    expect(place.childNodes).toHaveLength(0);
  });
});
