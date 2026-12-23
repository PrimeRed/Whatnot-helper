// Line 1 of docs/modules/router.md: who may ask.
import { beforeEach, describe, expect, it } from 'vitest';
import { DONE, openOwn, OWN_NO_TAB, OWN_TAB, PAGE, refused, SAVE, SAVED } from './stand-ins.testing';

const HOME = 'https://www.whatnot.com/';
const OTHER_ID = 'ponmlkjihgfedcbaponmlkjihgfedcba';

describe('1. only the seller page and the own pages may ask', () => {
  let door: ReturnType<typeof openOwn>;
  beforeEach(() => {
    door = openOwn();
  });

  const STRANGERS: [string, object][] = [
    ['a sender with another id', { ...PAGE, id: OTHER_ID }],
    ['another extension, from a page of its own', { id: OTHER_ID, origin: `chrome-extension://${OTHER_ID}` }],
    ['a sender with no id', { ...PAGE, id: undefined }],
    ['a tab whose address now is no seller page, though the page was loaded at one', { ...PAGE, tab: { url: HOME } }],
    ['an inner frame', { ...PAGE, frameId: 7 }],
    ['a sender with no frame to go by', { ...PAGE, frameId: undefined }],
    ["an origin that is not that of its tab's address", { ...PAGE, origin: 'https://example.invalid' }],
    ['a sender with no tab', { ...PAGE, tab: undefined }],
    ['a tab with no address', { ...PAGE, tab: {} }],
    ['a tab with an address that is none', { ...PAGE, tab: { url: '' } }],
    ["an own page set inside Whatnot's page", { ...OWN_TAB, frameId: 7, tab: PAGE.tab }],
    ['an own page set inside another own page', { ...OWN_TAB, frameId: 7 }],
  ];

  it.each(STRANGERS)('refuses %s', async (_who, sender) => {
    expect(await door.runtime.hand(SAVE, sender)).toEqual([refused('sender')]);
    expect(door.handed()).toBe(0);
  });

  it.each(STRANGERS)('tells %s nothing of the list', async (_who, sender) => {
    expect(await door.runtime.hand({ kind: 'nobody.listed' }, sender)).toEqual([refused('sender')]);
  });

  it.each([
    ["the page's script on an own page's kind", 'key.save', PAGE],
    ["an own page on the page's script's kind", 'note.clear', OWN_TAB],
    ["an own page in no tab on the page's script's kind", 'note.clear', OWN_NO_TAB],
  ])('refuses %s, with a wrong field too', async (_who, kind, sender) => {
    expect(await door.runtime.hand({ kind }, sender)).toEqual([refused('sender')]);
    expect(await door.runtime.hand({ kind, more: 1 }, sender)).toEqual([refused('sender')]);
    expect(door.handed()).toBe(0);
  });

  it.each([
    ['the top frame of a tab that shows a seller page', PAGE, 'page'],
    ['the same, though the page was loaded elsewhere', { ...PAGE, url: HOME }, 'page'],
    ['an own page in a tab of its own', OWN_TAB, 'own'],
    ['an own page in no tab', OWN_NO_TAB, 'own'],
  ])('hands on a message from %s', async (_who, sender, from) => {
    expect(await door.runtime.hand(SAVE, sender)).toEqual([SAVED]);
    expect(door.save.mock.calls).toEqual([[SAVE, from]]);
  });

  it('hands on a kind that is one asker\'s alone from that asker', async () => {
    expect(await door.runtime.hand({ kind: 'note.clear' }, PAGE)).toEqual([DONE]);
    expect(await door.runtime.hand({ kind: 'key.save' }, OWN_TAB)).toEqual([DONE]);
  });
});
