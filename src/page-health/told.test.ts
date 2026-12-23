// Acceptance line 1 of docs/modules/page-health.md: the seller is told
// which part of the helper is off, in plain words.
import { describe, expect, it, vi } from 'vitest';
import { health, need, type Part } from '@/page-health';
import { byRole, CHAT_OFF, hearHealth, put, useStage, WELL } from './stand-ins.testing';

const stage = useStage();

describe('1. a part whose place is not on the page', () => {
  it('is off at five seconds, and not before', () => {
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(4900);
    expect(events).toEqual([WELL]);
    vi.advanceTimersByTime(100);
    expect(events).toEqual([WELL, CHAT_OFF]);
  });

  it('is off five seconds after its own need was set, whenever that was', () => {
    need(stage.life, 'video', byRole('main'), vi.fn());
    put('main');
    vi.advanceTimersByTime(1300);
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(4900);
    expect(events).toEqual([WELL]);
    vi.advanceTimersByTime(100);
    expect(events).toEqual([WELL, CHAT_OFF]);
  });

  it.each<[Part, string]>([
    ['video', 'the video'],
    ['chat', 'the chat'],
    ['lineup', 'the line-up'],
    ['auction', 'the auction'],
    ['run', 'starting an auction'],
    ['post', 'posting in the chat'],
    ['givvy', 'starting a givvy'],
  ])('%s is named "%s"', (part, name) => {
    const { last } = hearHealth(stage.life);
    need(stage.life, part, byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(last()).toEqual({
      kind: 'health',
      off: [part],
      line: `Off: ${name}. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.`,
    });
  });

  it('several are named in the order of the list, and one that is found again no longer', () => {
    const { last } = hearHealth(stage.life);
    for (const part of ['run', 'chat', 'auction'] as const) {
      need(stage.life, part, byRole(part), vi.fn());
      vi.advanceTimersByTime(700);
    }
    vi.advanceTimersByTime(5000);
    expect(last()).toEqual({
      kind: 'health',
      off: ['chat', 'auction', 'run'],
      line: "Off: the chat, the auction, starting an auction. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them.",
    });
    put('auction');
    vi.advanceTimersByTime(1000);
    expect(last()).toEqual({
      kind: 'health',
      off: ['chat', 'run'],
      line: "Off: the chat, starting an auction. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them.",
    });
  });

  it('several that went at once are one change, though their needs were set a moment apart', () => {
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(3);
    need(stage.life, 'video', byRole('main'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(events.map(({ off }) => off)).toEqual([[], ['video', 'chat']]);
    vi.advanceTimersByTime(20_000);
    expect(events).toHaveLength(2);
  });

  it('is told at once to a listener that is set while it is off', () => {
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(hearHealth(stage.life).events).toEqual([CHAT_OFF]);
  });

  it('is never off where its place is found within the five seconds', () => {
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(4900);
    put('log');
    vi.advanceTimersByTime(20_000);
    expect(events).toEqual([WELL]);
  });
});

describe('1. what `health` hands on', () => {
  it('reaches no listener that another has just stopped', () => {
    let stop: () => void = vi.fn();
    health(stage.life, ({ off }) => {
      if (off.length > 0) stop();
    });
    const second = hearHealth(stage.life);
    stop = second.stop;
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(second.events).toEqual([WELL]);
  });

  it('is plain data', () => {
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(structuredClone(events)).toEqual([WELL, CHAT_OFF]);
  });

  it('reaches every listener, though one of them throws', () => {
    const fault = new Error('of a listener');
    const throwing = vi.fn(() => {
      throw fault;
    });
    health(stage.life, throwing);
    const { events } = hearHealth(stage.life);
    need(stage.life, 'chat', byRole('log'), vi.fn());
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([WELL, CHAT_OFF]);
    expect(stage.errors()).toEqual([fault, fault]);
  });
});
