// Line 3 of docs/modules/router.md: no message names an address that
// the background part fetches. That the network is not called is
// asked after every test here and in the other files, by
// stand-ins.testing.ts.
import { beforeEach, describe, expect, it } from 'vitest';
import { openOwn, PAGE, refused, SAVE, SAVED } from './stand-ins.testing';

describe('3. the door calls nothing, and a name is no address', () => {
  let door: ReturnType<typeof openOwn>;
  beforeEach(() => {
    door = openOwn();
  });

  it('refuses a message that fits but for one field more, which holds an address', async () => {
    expect(await door.runtime.hand({ ...SAVE, url: 'https://example.invalid/' }, PAGE)).toEqual([refused('shape')]);
    expect(door.handed()).toBe(0);
  });

  it('calls nothing for an address in words, which it hands on as text', async () => {
    const said = { ...SAVE, text: 'https://example.invalid/' };
    expect(await door.runtime.hand(said, PAGE)).toEqual([SAVED]);
    expect(door.save.mock.calls).toEqual([[said, 'page']]);
  });

  it.each(['ws://a', '//a', 'a.b', 'a/b', '..', 'a?b', 'a#b', 'a%2f', 'a:b', 'a@b', 'a\\b', 'a b'])('refuses %s where a name is asked for', async (id) => {
    expect(await door.runtime.hand({ ...SAVE, id }, PAGE)).toEqual([refused('shape')]);
    expect(door.handed()).toBe(0);
  });
});
