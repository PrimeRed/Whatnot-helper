// Acceptance lines 1, 2 and 3 of docs/modules/page-chat.md, on the page
// that the fake draws from the owner's saved copy.
import { expect } from '@playwright/test';
import type { Show } from '../../fakes/whatnot/index';
import { JOINED, openLive, saidBy, saidIn, show, startReader, test } from './with-chat';

/** All that the chat gets in the standard show, with the winner's notice where its one sale ends. */
const all = show.happenings.flatMap((happening, at) => {
  const sale = happening.at > 50_000 && (show.happenings[at - 1]?.at ?? 0) <= 50_000;
  return [...(sale ? [{ kind: 'notice', text: 'brass_lantern won Fennholt Field 38 for $17' } as const] : []), ...saidBy(happening)];
});

test('1. the standard show is told line by line, each once and in order, with its kind', async ({ page, fake }) => {
  await openLive(page);
  const reader = await startReader(page);
  expect(saidIn(await reader.heard())).toEqual(all.slice(0, 3));
  for (let at = 5000; at <= 120_000; at += 5000) await fake.tab(page).to(at);
  const events = await reader.heard();
  expect(events.map(({ kind }) => kind)).toEqual(['stood', ...events.slice(1).map(() => 'came')]);
  expect(saidIn(events)).toEqual(all);
  expect(events.flatMap(({ lines }) => lines.map(({ n }) => n))).toEqual(all.map((_, at) => at + 1));
  expect(fake.refused()).toEqual([]);
});

test('1. a message that would be markup is its own characters, and adds no element', async ({ page, fake }) => {
  await openLive(page);
  const reader = await startReader(page);
  await fake.tab(page).to(120_000);
  const markup = show.happenings.flatMap((happening) => (happening.kind === 'say' && happening.text.includes('<') ? [happening.text] : []));
  expect(markup).toHaveLength(1);
  const said = saidIn(await reader.heard()).flatMap((line) => (line.kind === 'say' && line.text.includes('<') ? [line.text] : []));
  expect(said).toEqual(markup);
  await expect(page.locator('img[src="x"], img[onerror]')).toHaveCount(0);
  expect(await page.evaluate(() => 'ranFromChat' in window)).toBe(false);
});

test('2. each join is a join, and the message whose only word is "joined" is a message', async ({ page, fake }) => {
  await openLive(page);
  const reader = await startReader(page);
  await fake.tab(page).to(120_000);
  const said = saidIn(await reader.heard());
  const joins = show.happenings.flatMap((happening) => (happening.kind === 'say' && happening.text === JOINED ? [happening.who] : []));
  expect(joins.length).toBeGreaterThanOrEqual(20);
  expect(said.flatMap((line) => (line.kind === 'join' ? [line.who] : []))).toEqual(joins);
  expect(said.filter((line) => line.kind === 'say' && line.text === 'joined')).toEqual([{ kind: 'say', who: 'paperboat_sol', text: 'joined' }]);
});

const COUNT = 500;
const crowded: Show = {
  ...show,
  happenings: Array.from({ length: COUNT }, (_, at) => ({ at: 1000, kind: 'say', who: 'tidewater_lee', text: `line ${String(at + 1)}` }) as const),
};

test.describe('3. a show of 500 lines at one time', () => {
  test.use({ plays: crowded });

  test('has the 500 come together, in order, each once', async ({ page, fake }) => {
    await openLive(page);
    const reader = await startReader(page);
    await fake.tab(page).to(1000);
    const events = await reader.heard();
    expect(events.map(({ kind, lines }) => [kind, lines.length])).toEqual([['stood', 0], ['came', COUNT]]);
    expect(saidIn(events)).toEqual(crowded.happenings.flatMap(saidBy));
  });
});
