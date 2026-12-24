// Acceptance line 7 of docs/modules/page-video.md: it tells what
// stands, as plain data.
import { describe, expect, it, vi } from 'vitest';
import { place } from '@/page-video';
import { expectBare, frame, hearOff, NOT_PLACED, PLACE, placed, placeIn, putVideo, setPicture, standsAt, turn, useStage } from './stand-ins.testing';

const stage = useStage();

describe('7. what `hear` is told within `place`', () => {
  it.each([
    [1080, 1920],
    [720, 1280],
  ])('placed, with a picture of %d by %d', (wide, high) => {
    const video = putVideo(wide, high);
    expect(placeIn(stage.life, stage.into).events).toEqual([placed(wide, high)]);
    expect(standsAt(video, PLACE)).toBe(true);
  });

  it('not placed, with no `video`', () => {
    expect(placeIn(stage.life, stage.into).events).toEqual([NOT_PLACED]);
  });

  it('not placed, with a `video` that has no picture', () => {
    const video = putVideo();
    expect(placeIn(stage.life, stage.into).events).toEqual([NOT_PLACED]);
    expectBare(video);
  });

  it('is plain data', () => {
    putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    expect(structuredClone(events)).toEqual([{ kind: 'video', placed: true, wide: 1080, high: 1920 }]);
  });
});

describe('7. what `hear` is told as things change', () => {
  it('the new size of the picture', () => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    setPicture(video, 720, 1280);
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([placed(1080, 1920), placed(720, 1280)]);
  });

  it('nothing while nothing changes', () => {
    putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    vi.advanceTimersByTime(10_000);
    expect(events).toEqual([placed(1080, 1920)]);
  });

  it.each([
    ['both', 0, 0],
    ['its width', 0, 1920],
    ['its height', 1080, 0],
  ])('not placed within a second of the size coming to be 0, in %s, and never placed with a 0', (_, wide, high) => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    setPicture(video, wide, high);
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([placed(1080, 1920), NOT_PLACED]);
    expectBare(video);
  });

  it('placed within a second of a `video` getting its size with no change of the page', () => {
    const video = putVideo();
    const { events } = placeIn(stage.life, stage.into);
    vi.advanceTimersByTime(300);
    setPicture(video, 1080, 1920);
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([NOT_PLACED, placed(1080, 1920)]);
    expect(standsAt(video, PLACE)).toBe(true);
  });

  it('not placed, then placed, when the `video` becomes another, the old one bare before the new one is lifted', async () => {
    const old = putVideo(1080, 1920);
    const other = document.createElement('video');
    setPicture(other, 720, 1280);
    // What each of the two bears as `hear` is told.
    const seen: { placed: boolean; old: string[]; other: string[] }[] = [];
    place(stage.life, stage.into, (event) => {
      seen.push({ placed: event.placed, old: old.getAttributeNames(), other: other.getAttributeNames() });
    });
    const both = old.getAttributeNames();
    old.replaceWith(other);
    await turn();
    expect(both).toHaveLength(2);
    expect(seen).toEqual([
      { placed: true, old: both, other: [] },
      { placed: false, old: [], other: [] },
      { placed: true, old: [], other: both },
    ]);
    expect(standsAt(other, PLACE)).toBe(true);
  });

  it('not placed when the `video` is taken out, with no error, though a frame is drawn first', async () => {
    const video = putVideo(1080, 1920);
    const { events } = placeIn(stage.life, stage.into);
    video.remove();
    frame();
    await turn();
    expect(events).toEqual([placed(1080, 1920), NOT_PLACED]);
  });

  it('though it throws, which leaves the picture in its place', () => {
    const video = putVideo(1080, 1920);
    const fault = new Error('of the listener');
    place(stage.life, stage.into, () => {
      throw fault;
    });
    expect(standsAt(video, PLACE)).toBe(true);
    expect(stage.errors()).toEqual([fault]);
  });
});

describe('7. the part `video`', () => {
  it('is off five seconds after there was no `video`, and not before', () => {
    const off = hearOff(stage.life);
    placeIn(stage.life, stage.into);
    vi.advanceTimersByTime(4900);
    expect(off).toEqual([[]]);
    vi.advanceTimersByTime(100);
    expect(off).toEqual([[], ['video']]);
  });
});
