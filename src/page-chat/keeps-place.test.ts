// Acceptance line 5 of docs/modules/page-chat.md: it keeps its place in
// a chat that Whatnot changes.
import { describe, expect, it } from 'vitest';
import { hearChat, line, many, putChat, short, turn, useStage } from './stand-ins.testing';

const stage = useStage();

describe('5. in a chat that changes', () => {
  it('nothing is told of 50 lines taken out at the top, and the next come once', async () => {
    const { lines } = putChat(...many(60));
    const { events } = hearChat(stage.life);
    for (const one of [...lines.children].slice(0, 50)) one.remove();
    await turn();
    expect(events).toHaveLength(1);
    lines.append(line('ada', 'next'));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '61 next']]);
  });

  it('the three come that are added after the last was taken out', async () => {
    const { lines } = putChat(...many(3));
    const { events } = hearChat(stage.life);
    lines.lastElementChild?.remove();
    lines.append(...many(3, 4));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '4 line 4', '5 line 5', '6 line 6']]);
  });

  it('older lines put in above and between come to nobody, and are in the next `stood`', async () => {
    const { lines } = putChat(...many(2));
    const { events } = hearChat(stage.life);
    lines.prepend(line('ada', 'above'));
    lines.lastElementChild?.before(line('ada', 'between'));
    await turn();
    expect(events).toHaveLength(1);
    const late = hearChat(stage.another().life);
    expect(late.events.map(short)).toEqual([['stood', '3 above', '1 line 1', '4 between', '2 line 2']]);
    lines.append(line('ada', 'next'));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '5 next']]);
    expect(late.events.slice(1).map(short)).toEqual([['came', '5 next']]);
  });

  it('an older line put in between stays old, also once the line below it is gone', async () => {
    const { lines } = putChat(...many(2));
    const { events } = hearChat(stage.life);
    lines.lastElementChild?.before(line('ada', 'between'));
    await turn();
    lines.lastElementChild?.remove();
    await turn();
    expect(events).toHaveLength(1);
    lines.append(line('ada', 'next'));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '3 next']]);
  });

  it('an older line put in between stays old, also where the line below it goes in the same turn', async () => {
    const { lines } = putChat(...many(2));
    const { events } = hearChat(stage.life);
    const last = lines.lastElementChild;
    last?.before(line('ada', 'between'));
    last?.previousElementSibling?.before(line('ada', 'above that'));
    last?.remove();
    lines.append(line('ada', 'next'));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '3 next']]);
  });

  it('all is told anew where only an older line put in above still stands', async () => {
    const { lines } = putChat(...many(2));
    const { events } = hearChat(stage.life);
    lines.prepend(line('ada', 'above'));
    await turn();
    while (lines.childElementCount > 1) lines.lastElementChild?.remove();
    await turn();
    expect(events.slice(1).map(short)).toEqual([['stood', '3 above']]);
  });

  it('a line whose words change is not told again', async () => {
    const { lines } = putChat(...many(2));
    const { events } = hearChat(stage.life);
    const words = lines.lastElementChild?.querySelector('span:last-child');
    words?.replaceChildren('other words');
    await turn();
    expect(lines.textContent).toContain('other words');
    expect(events).toHaveLength(1);
  });

  it('all is told anew where every line is put in anew', async () => {
    const { lines } = putChat(...many(3));
    const { events } = hearChat(stage.life);
    lines.replaceChildren(...many(4));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['stood', '4 line 1', '5 line 2', '6 line 3', '7 line 4']]);
  });

  it('an emptied chat is told as such, and the next lines are new', async () => {
    const { lines } = putChat(...many(3));
    const { events } = hearChat(stage.life);
    lines.replaceChildren();
    await turn();
    lines.append(line('ada', 'next'));
    await turn();
    expect(events.slice(1).map(short)).toEqual([['stood'], ['came', '4 next']]);
  });

  it('an element that is moved below in one turn is a new line, and so is one added above it', async () => {
    const { lines } = putChat(...many(3));
    const { events } = hearChat(stage.life);
    const top = lines.firstElementChild;
    lines.append(line('ada', 'next'));
    if (top) lines.append(top);
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '4 next', '5 line 1']]);
  });

  it('an element that was taken out and is used again below is a new line', async () => {
    const { lines } = putChat(...many(3));
    const { events } = hearChat(stage.life);
    const top = lines.firstElementChild;
    top?.remove();
    await turn();
    if (top) lines.append(top);
    await turn();
    expect(events.slice(1).map(short)).toEqual([['came', '4 line 1']]);
  });
});
