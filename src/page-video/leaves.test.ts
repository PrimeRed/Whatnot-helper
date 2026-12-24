// Acceptance line 9 of docs/modules/page-video.md: it leaves with its
// life, and leaves nothing.
import { describe, expect, it, vi } from 'vitest';
import { whole } from '@/page-health';
import { place, type Video } from '@/page-video';
import { expectBare, NOT_PLACED, placed, placeIn, putVideo, turn, useStage } from './stand-ins.testing';

const stage = useStage();
// Of the stage's two lives and the test's own: the look of each `start`.
const ownTimers = 3;

describe.each<[string, (made: { end: () => void; stop: () => void }) => void]>([
  ['after the life has ended', ({ end }) => {
    end();
  }],
  ['after the function it gave back is called', ({ stop }) => {
    stop();
    stop();
  }],
])('9. %s', (_, leave) => {
  it("the `video` and the page's sheets are as they were", () => {
    const { life, end } = stage.another();
    const video = putVideo(1080, 1920);
    const { stop } = placeIn(life, stage.into);
    expect(document.adoptedStyleSheets).toHaveLength(1);
    leave({ end, stop });
    expectBare(video);
  });

  it('`hear` is not called again, no finder is called, and nothing is left set', async () => {
    const { life, end } = stage.another();
    const video = putVideo(1080, 1920);
    const { events, stop } = placeIn(life, stage.into);
    vi.advanceTimersByTime(3000);
    expect(vi.getTimerCount()).toBeGreaterThan(ownTimers);
    leave({ end, stop });
    expect(vi.getTimerCount()).toBe(ownTimers - (life.ended ? 1 : 0));
    const find = vi.spyOn(document, 'querySelectorAll');
    video.remove();
    putVideo(720, 1280);
    await turn();
    vi.advanceTimersByTime(60_000);
    expect(find).not.toHaveBeenCalled();
    expect(events).toEqual([placed(1080, 1920)]);
    expect(whole('video')).toBe(false);
  });

  it('leaves as clean where no picture was found', () => {
    const { life, end } = stage.another();
    const { events, stop } = placeIn(life, stage.into);
    leave({ end, stop });
    const video = putVideo(1080, 1920);
    vi.advanceTimersByTime(60_000);
    expect(events).toEqual([NOT_PLACED]);
    expectBare(video);
  });
});

it('ended by `hear` itself it is gone (9), and nothing goes on', () => {
  const { life, end } = stage.another();
  const video = putVideo(1080, 1920);
  const events: Video[] = [];
  place(life, stage.into, (event) => {
    events.push(event);
    end();
  });
  vi.advanceTimersByTime(5000);
  expect(events).toEqual([placed(1080, 1920)]);
  expectBare(video);
});
