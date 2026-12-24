// Line 8 of docs/modules/screen.md, as far as jsdom can tell: the
// notice shows what it is given, as text.
import { describe, expect, it, vi } from 'vitest';
import { notice } from '@/screen';
import { lines, markup, saidHow, started, useStage } from './stand-ins.testing';

const stage = useStage();
const VIDEO_OFF = "Off: the video. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.";

describe('8. the notice', () => {
  it('has the lines in the order set, a fault as an alert and news as a status', async () => {
    const { life } = await started(stage);
    notice(life, 'news', 'one');
    notice(life, 'fault', 'two');
    notice(life, 'news', 'three');
    expect(lines()).toEqual([['status', 'one'], ['alert', 'two'], ['status', 'three']]);
  });

  it('is there for a screen reader before it has a line, so that what comes into it is said', async () => {
    await started(stage);
    expect(lines()).toEqual([]);
    expect(saidHow()).toBe('polite');
  });

  it("has `page-health`'s line first, as a fault, for as long as it holds", async () => {
    const { life } = await started(stage);
    notice(life, 'news', 'one');
    // There is no video on this page, which counts after five seconds.
    vi.advanceTimersByTime(5000);
    expect(lines()).toEqual([['alert', VIDEO_OFF], ['status', 'one']]);
    notice(life, 'fault', 'two');
    expect(lines()).toEqual([['alert', VIDEO_OFF], ['status', 'one'], ['alert', 'two']]);
  });

  it('shows what would be markup as its own characters', async () => {
    const { life } = await started(stage);
    const line = '<img src=x onerror=alert(1)> & <b>bold</b>';
    notice(life, 'news', line);
    expect(lines()).toEqual([['status', line]]);
    expect(markup()).toEqual([]);
  });

  it('loses a line when its function is called, and no other, of two that read the same', async () => {
    const { life } = await started(stage);
    const stop = notice(life, 'news', 'the same');
    notice(life, 'fault', 'the same');
    stop();
    expect(lines()).toEqual([['alert', 'the same']]);
    stop();
    expect(lines()).toEqual([['alert', 'the same']]);
  });

  it('loses a line when its life ends', async () => {
    const { life } = await started(stage);
    const other = stage.another();
    notice(other.life, 'news', 'of the other');
    notice(life, 'news', 'of the first');
    other.end();
    expect(lines()).toEqual([['status', 'of the first']]);
    notice(other.life, 'news', 'too late');
    expect(lines()).toEqual([['status', 'of the first']]);
  });

  it('is no fault to use where no screen has started', () => {
    const stop = notice(stage.another().life, 'fault', 'unseen');
    expect(() => {
      stop();
    }).not.toThrow();
  });
});
