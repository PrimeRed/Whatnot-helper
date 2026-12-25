// Lines 5 and 8 of docs/modules/quiet-chat.md, as far as jsdom can tell:
// it has its place or does nothing, and leaves nothing behind.
import { describe, expect, it } from 'vitest';
import { chatLives, fill, healthLives, join, list, place, quietChat, say, screen, settled, started, switches, tell, tellOff, turnSwitch, useStage } from './stand-ins.testing';

const stage = useStage(document);

describe('5. where `fill` gives no place', () => {
  it('as `none`, nothing is read and nothing is asked', async () => {
    quietChat(stage.another().life, new URL(location.href));
    await settled();
    expect(chatLives()).toEqual([]);
    expect(healthLives()).toEqual([]);
    expect(stage.asked).toEqual([]);
  });

  it('as `taken`, nothing is read, asked or drawn', async () => {
    screen(stage.another().life, new URL(location.href));
    const other = fill(stage.another().life, 'chat');
    expect(other.ok).toBe(true);
    quietChat(stage.another().life, new URL(location.href));
    await settled();
    expect(chatLives()).toEqual([]);
    expect(stage.asked).toEqual([]);
    expect(place().childNodes).toHaveLength(0);
  });
});

describe('8. after its life has ended', () => {
  it('the place is empty and can be filled anew, and the lives it gave have ended', async () => {
    const { end } = await started(stage);
    tell('stood', say('ada', 'one'));
    // The first of these is `screen`'s own.
    expect(healthLives()).toHaveLength(2);
    expect(chatLives()).toHaveLength(1);
    end();
    expect(place().childNodes).toHaveLength(0);
    expect(chatLives()[0]?.ended).toBe(true);
    expect(healthLives()[1]?.ended).toBe(true);
    expect(fill(stage.another().life, 'chat').ok).toBe(true);
  });

  it('lines and words that are still handed on change nothing', async () => {
    const { end } = await started(stage);
    tell('stood', say('ada', 'one'), join('bea'));
    const old = list();
    const drawn = place();
    const before = drawn.outerHTML;
    end();
    tell('came', say('ada', 'two'));
    tell('stood');
    tellOff('chat');
    expect(drawn.outerHTML).toBe(before);
    expect(old.children).toHaveLength(1);
    expect(place().childNodes).toHaveLength(0);
  });

  it('a second start has the switch once', async () => {
    const { end } = await started(stage);
    end();
    quietChat(stage.another().life, new URL(location.href));
    await settled();
    turnSwitch();
    expect(switches()).toHaveLength(1);
  });
});
