// Line 3 of docs/modules/quiet-chat.md, what turns on the clock and on
// where a scroll leaves the list, with boxes stood in for: each line is
// 20 px high, and the list 100. What Chrome does is proved end to end.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { button, join, list, many, say, shown, started, tell, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);
const [LINE, HIGH] = [20, 100];
const TWO_MINUTES = 120_000;

const isList = (element: Element): boolean => element.getAttribute('role') === 'log';
let top = 0;
let box: HTMLElement;
const highest = () => Math.max(0, box.childElementCount * LINE - HIGH);

beforeEach(() => {
  top = 0;
  box = document.createElement('div');
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function high(this: Element) {
    return isList(this) ? HIGH : 0;
  });
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function whole(this: Element) {
    return isList(this) ? Math.max(HIGH, this.children.length * LINE) : 0;
  });
  vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(() => Math.min(top, highest()));
  vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation((to) => {
    top = Math.min(Math.max(0, to), highest());
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function boxOf(this: HTMLElement) {
    if (isList(this)) return new DOMRect(0, 0, 500, HIGH);
    if (this.parentElement !== box) return new DOMRect();
    return new DOMRect(0, [...box.children].indexOf(this) * LINE - Math.min(top, highest()), 500, LINE);
  });
});

async function startedWithBoxes(): Promise<void> {
  await started(stage);
  box = list();
}

/** The seller scrolls the list to there. */
function scrollTo(to: number): void {
  top = Math.min(Math.max(0, to), highest());
  list().dispatchEvent(new Event('scroll'));
}
const atEnd = () => box.scrollTop === highest();
const firstInSight = () => shown()[Math.floor(list().scrollTop / LINE)];

describe('3. where a scroll leaves the list', () => {
  it('at its end it follows, and no button shows', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    expect(atEnd()).toBe(true);
    tell('came', ...many(3, 21));
    expect(atEnd()).toBe(true);
    list().dispatchEvent(new Event('scroll'));
    expect(button()).toBeUndefined();
  });

  it('anywhere else it stays, and the button counts the lines that came since and show', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    expect(button()?.textContent).toBe('Jump to newest');
    tell('came', say('ada', 'line 21'));
    expect(button()?.textContent).toBe('1 new');
    tell('came', join('bea'), ...many(36, 22));
    expect(button()?.textContent).toBe('37 new');
    expect(firstInSight()).toBe('ada line 6');
    turnSwitch();
    expect(button()?.textContent).toBe('38 new');
  });

  it('to within 2 px of its end it follows again, and the next count starts anew', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    tell('came', ...many(2, 21));
    scrollTo(highest() - 2);
    expect(button()).toBeUndefined();
    expect(atEnd()).toBe(true);
    scrollTo(100);
    expect(button()?.textContent).toBe('Jump to newest');
  });

  it('a slow scroll away from the end is not undone, however little each step is', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    const end = highest();
    scrollTo(end - 2);
    expect(box.scrollTop).toBe(end - 2);
    expect(button()).toBeUndefined();
    scrollTo(box.scrollTop - 2);
    expect(box.scrollTop).toBe(end - 4);
    expect(button()?.textContent).toBe('Jump to newest');
  });

  it('a scroll of its own drawing changes nothing', async () => {
    await startedWithBoxes();
    tell('stood', join('ada'), join('bea'), ...many(20));
    scrollTo(100);
    turnSwitch();
    expect(firstInSight()).toBe('ada line 6');
    vi.advanceTimersByTime(TWO_MINUTES - 1);
    // Chrome's word of what the module set comes later.
    list().dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(1);
    expect(button()).toBeUndefined();
  });

  it('where the first line in sight is a join that goes, the next one that stays takes its place', async () => {
    await startedWithBoxes();
    tell('stood', ...many(10), join('bea'), join('cleo'), ...many(20, 11));
    turnSwitch();
    scrollTo(200);
    expect(firstInSight()).toBe('bea joined');
    turnSwitch();
    expect(list().scrollTop).toBe(160);
    expect(shown()[10]).toBe('ada line 11');
  });
});

describe('3. it goes back to the newest', () => {
  it('at a press of the button, with the focus on the list', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    button()?.click();
    expect(atEnd()).toBe(true);
    expect(button()).toBeUndefined();
    expect((list().getRootNode() as ShadowRoot).activeElement).toBe(list());
  });

  it('by itself, two minutes after the last scroll, whatever came meanwhile', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    vi.advanceTimersByTime(TWO_MINUTES - 1000);
    scrollTo(60);
    vi.advanceTimersByTime(TWO_MINUTES - 1);
    tell('came', ...many(5, 21));
    expect(firstInSight()).toBe('ada line 4');
    vi.advanceTimersByTime(1);
    expect(atEnd()).toBe(true);
    expect(button()).toBeUndefined();
    // It takes the focus from nobody.
    expect((list().getRootNode() as ShadowRoot).activeElement).not.toBe(list());
  });

  it('by itself with the focus on the button, which then goes to the list', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    button()?.focus();
    vi.advanceTimersByTime(TWO_MINUTES);
    expect((list().getRootNode() as ShadowRoot).activeElement).toBe(list());
  });

  it('at a new `stood`, and no clock of the old one runs on', async () => {
    await startedWithBoxes();
    tell('stood', ...many(20));
    scrollTo(100);
    tell('stood', ...many(30));
    expect(atEnd()).toBe(true);
    expect(button()).toBeUndefined();
    vi.advanceTimersByTime(TWO_MINUTES - 1);
    scrollTo(100);
    vi.advanceTimersByTime(1);
    expect(button()?.textContent).toBe('Jump to newest');
  });
});
