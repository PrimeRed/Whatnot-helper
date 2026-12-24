// Lines 4 and 6 of docs/modules/screen.md, as far as jsdom can tell: a
// feature gets its place, and its styles stay in the helper's screen.
import { describe, expect, it } from 'vitest';
import type { Life } from '@/lifecycle';
import { fill, type Place } from '@/screen';
import { holds, sheets, started, useStage } from './stand-ins.testing';

const stage = useStage();

/** The place's element, where `fill` gives one. */
function filled(life: Life, place: Place, styles?: string): HTMLElement {
  const answer = fill(life, place, styles);
  if (!answer.ok) throw new Error(answer.reason.kind);
  return answer.value;
}

describe('6. `fill`', () => {
  it.each<[Place, string]>([
    ['status', 'Status'],
    ['status', 'Actions'],
    ['run', 'Actions'],
    ['chat', 'Chat'],
    ['questions', 'Chat'],
    ['stop', 'Helper'],
    ['tools', 'Helper'],
  ])('gives the place `%s` in the area %s, empty', async (place, area) => {
    const { life } = await started(stage);
    const element = filled(life, place);
    expect(holds(area, element)).toBe(true);
    expect(element.childNodes).toHaveLength(0);
  });

  it('answers `none` before the part has started, and after it has ended', async () => {
    const { life } = stage.another();
    expect(fill(life, 'chat')).toEqual({ ok: false, reason: { kind: 'none' } });
    const { end } = await started(stage);
    end();
    expect(fill(life, 'chat')).toEqual({ ok: false, reason: { kind: 'none' } });
  });

  it('answers `taken` to a second, and leaves the first and the styles as they were', async () => {
    const { life } = await started(stage);
    const element = filled(life, 'chat', '.one { color: red }');
    element.append('the first');
    const before = sheets();
    expect(fill(life, 'chat', '.two { color: red }')).toEqual({ ok: false, reason: { kind: 'taken' } });
    expect(sheets()).toEqual(before);
    expect(element.textContent).toBe('the first');
    expect(fill(life, 'run').ok).toBe(true);
  });

  it("empties the place at the end of the filler's life, and gives it anew", async () => {
    await started(stage);
    const before = sheets();
    const { life, end } = stage.another();
    const old = filled(life, 'chat', '.one { color: red }');
    old.append('the first');
    old.className = 'of-the-first';
    end();
    expect(holds('Chat', old)).toBe(false);
    expect(sheets()).toEqual(before);
    const next = filled(stage.another().life, 'chat');
    expect(next.childNodes).toHaveLength(0);
    expect(next.className).toBe('');
    expect(holds('Chat', next)).toBe(true);
  });

  it('gives a life that is over nothing that stays', async () => {
    await started(stage);
    const before = sheets();
    const { life, end } = stage.another();
    end();
    const element = filled(life, 'chat', '.one { color: red }');
    expect(holds('Chat', element)).toBe(false);
    expect(sheets()).toEqual(before);
    expect(fill(stage.another().life, 'chat').ok).toBe(true);
  });
});

it("4. the styles handed to `fill` are among the shadow root's sheets, after the screen's own, and not the page's", async () => {
  const { life } = await started(stage);
  const before = sheets();
  filled(life, 'chat', '.of-the-chat { color: red }');
  expect(sheets().slice(0, before.length)).toEqual(before);
  expect(sheets().slice(before.length).map(({ cssRules }) => [...cssRules].map(({ cssText }) => cssText).join())).toEqual([expect.stringContaining('.of-the-chat')]);
  expect(document.adoptedStyleSheets).toEqual([]);
  expect(document.styleSheets).toHaveLength(0);
});
