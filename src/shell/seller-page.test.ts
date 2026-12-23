// Line 8 of docs/modules/shell.md: which addresses are a show's, and
// which of them are one place.
import { describe, expect, it } from 'vitest';
import { sellerPage } from '@/shell';
import { placeOf } from './seller-page';
import { ELSEWHERE, HOST, NEXT_SHOW, SHOW } from './stand-ins.testing';

const takes = (address: string) => sellerPage(new URL(address));
const place = (address: string) => placeOf(new URL(address));

describe("8. it takes a show's address", () => {
  it.each([
    ['as it is', SHOW],
    ['with what follows `?`', `${SHOW}?tab=chat`],
    ['with what follows `#`', `${SHOW}#chat`],
    ['with both', `${SHOW}?tab=chat#top`],
    ['with a `/` at its end', `${SHOW}/`],
  ])('%s', (_how, address) => {
    expect(takes(address)).toBe(true);
  });
});

describe('8. it takes no other', () => {
  it.each([
    ['the list of shows, without a code', `${HOST}/dashboard/live`],
    ['the same with a `/`', `${HOST}/dashboard/live/`],
    ['a page below a show', `${SHOW}/edit`],
    ["the viewers' page of a show", `${HOST}/live/one`],
    ['another path of the dashboard', ELSEWHERE],
    ['a path that only begins alike', `${HOST}/dashboard/lively/one`],
    ["a path that holds a show's further in", `${HOST}/en/dashboard/live/one`],
    ['the first page', `${HOST}/`],
    ["a show's path after `?`", `${HOST}/?next=/dashboard/live/one`],
    ['the same path at another host', 'https://www.elsewhere.example/dashboard/live/one'],
    ['at a host that begins alike', 'https://www.whatnot.com.elsewhere.example/dashboard/live/one'],
    ['at `whatnot.com` without `www`', 'https://whatnot.com/dashboard/live/one'],
    ['at another port', 'https://www.whatnot.com:8443/dashboard/live/one'],
    ['by plain `http`', 'http://www.whatnot.com/dashboard/live/one'],
  ])('%s', (_what, address) => {
    expect(takes(address)).toBe(false);
  });
});

describe('8. places', () => {
  it("two shows' addresses are two", () => {
    expect(place(SHOW)).not.toBe(place(NEXT_SHOW));
  });

  it.each(['?tab=chat', '#chat', '?tab=chat#top', '/', '/?tab=chat'])("one show's address with %s is the same one", (more) => {
    expect(place(SHOW + more)).toBe(place(SHOW));
  });

  it('all other addresses are one, and no show is in it', () => {
    const others = [ELSEWHERE, `${HOST}/`, `${HOST}/dashboard/live/`, `${SHOW}/edit`].map(place);
    expect(new Set(others).size).toBe(1);
    expect(others).not.toContain(place(SHOW));
  });
});
