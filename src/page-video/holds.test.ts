// Acceptance line 8 of docs/modules/page-video.md: a lift that does not
// hold is undone, and said. With it, that the place is held.
import { describe, expect, it, vi } from 'vitest';
import { whole } from '@/page-health';
import { place } from '@/page-video';
import { chrome, expectBare, frame, hearOff, NOT_PLACED, PLACE, placed, placeIn, putVideo, setBox, standsAt, useStage } from './stand-ins.testing';

const stage = useStage();

describe('8. a lift that does not hold is undone', () => {
  it.each<[string, (video: HTMLVideoElement) => void, string[]]>([
    ['Chrome refuses the lift', () => (chrome.refuses = true), []],
    ["the picture's box is not the place's", () => (chrome.misplaces = true), []],
    ["the `video` bears a popover of the page's own", (video) => {
      video.setAttribute('popover', 'auto');
    }, ['popover']],
  ])('where %s', (_, spoil, left) => {
    const video = putVideo(1080, 1920);
    spoil(video);
    const off = hearOff(stage.life);
    const { events } = placeIn(stage.life, stage.into);
    expectBare(video, left);
    expect(video.getAttribute('popover')).toBe(left.length > 0 ? 'auto' : null);
    expect(events).toEqual([NOT_PLACED]);
    expect(whole('video')).toBe(false);
    expect(stage.errors()).toHaveLength(1);
    vi.advanceTimersByTime(4900);
    expect(off).toEqual([[]]);
    vi.advanceTimersByTime(100);
    expect(off).toEqual([[], ['video']]);
    vi.advanceTimersByTime(20_000);
    expect(events).toEqual([NOT_PLACED]);
    expect(stage.errors()).toEqual([]);
  });

  it('and is not tried again on that element, but on another', () => {
    chrome.refuses = true;
    const first = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    expect(stage.errors()).toHaveLength(1);
    chrome.refuses = false;
    vi.advanceTimersByTime(5000);
    expectBare(first);
    first.remove();
    const second = putVideo(720, 1280);
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([NOT_PLACED, placed(720, 1280)]);
    expect(standsAt(second, PLACE)).toBe(true);
  });

  it('where it has ended and is refused when made again', () => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    chrome.refuses = true;
    video.hidePopover();
    frame();
    expectBare(video);
    expect(events).toEqual([placed(1080, 1920), NOT_PLACED]);
    expect(stage.errors()).toHaveLength(1);
    vi.advanceTimersByTime(20_000);
    expect(events).toHaveLength(2);
    expect(stage.errors()).toEqual([]);
    expectBare(video);
  });

  it('but is lifted again within a second of what stood in the way being gone', () => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    for (const times of [1, 2]) {
      chrome.misplaces = true;
      vi.advanceTimersByTime(5000);
      expectBare(video);
      expect(stage.errors()).toHaveLength(1);
      chrome.misplaces = false;
      vi.advanceTimersByTime(1000);
      expect(standsAt(video, PLACE)).toBe(true);
      expect(events).toHaveLength(1 + 2 * times);
    }
    expect(events.map((event) => event.placed)).toEqual([true, false, true, false, true]);
  });
});

describe('8. what holds is held, by the next frame', () => {
  it.each<[string, (video: HTMLVideoElement) => void]>([
    ['the lift was ended by another', (video) => {
      video.hidePopover();
    }],
    ['its `popover` was taken away', (video) => {
      video.removeAttribute('popover');
    }],
    ['its mark was taken away', (video) => {
      video.removeAttribute('data-whatnot-helper-video');
    }],
    ["the page's sheets were set anew", () => {
      document.adoptedStyleSheets = [];
    }],
  ])('when %s', (_, spoil) => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    spoil(video);
    expect(standsAt(video, PLACE)).toBe(false);
    frame();
    expect(standsAt(video, PLACE)).toBe(true);
    expect(events).toEqual([placed(1080, 1920)]);
  });

  it('when the place has moved, and when it is narrower', () => {
    const video = putVideo(1080, 1920);
    placeIn(stage.life, stage.into);
    setBox(stage.into, { left: 200 });
    frame();
    expect(standsAt(video, { ...PLACE, left: 200 })).toBe(true);
    setBox(stage.into, { width: 300 });
    frame();
    expect(standsAt(video, { ...PLACE, left: 200, width: 300 })).toBe(true);
  });
});

describe('8. one placing at a time', () => {
  it('a second is answered `taken`, and changes nothing', () => {
    const video = putVideo(1080, 1920);
    const { events, stop } = placeIn(stage.life, stage.into);
    const other = document.createElement('div');
    const hear = vi.fn();
    expect(place(stage.life, other, hear)).toEqual({ ok: false, reason: { kind: 'taken' } });
    vi.advanceTimersByTime(2000);
    expect(hear).not.toHaveBeenCalled();
    expect(events).toEqual([placed(1080, 1920)]);
    expect(standsAt(video, PLACE)).toBe(true);
    stop();
    setBox(other, { left: 5, top: 5, width: 90, height: 160 });
    expect(placeIn(stage.life, other).events).toEqual([placed(1080, 1920)]);
    expect(standsAt(video, { left: 5, top: 5, width: 90, height: 160 })).toBe(true);
  });

  it('on a life that is over it sets nothing and calls nothing', () => {
    const { life, end } = stage.another();
    end();
    const video = putVideo(1080, 1920);
    const timers = vi.getTimerCount();
    const { events } = placeIn(life, stage.into);
    vi.advanceTimersByTime(2000);
    expect(events).toEqual([]);
    expect(vi.getTimerCount()).toBe(timers);
    expect(whole('video')).toBe(false);
    expectBare(video);
    // It stands in nobody's way.
    expect(placeIn(stage.life, stage.into).events).toEqual([placed(1080, 1920)]);
  });
});
