// Acceptance line 4 of docs/modules/page-chat.md, on the page that the
// fake draws from the owner's saved copy.
import { expect } from '@playwright/test';
import type { Fake } from '../../fakes/whatnot/index';
import { openLive, saidBy, saidIn, show, startReader, test } from './with-chat';

/** All that is said in the chat up to a time before the show's sale ends. */
const upTo = (ms: number) => show.happenings.filter(({ at }) => at <= ms).flatMap(saidBy);

const losses: [string, (tab: ReturnType<Fake['tab']>) => Promise<void>][] = [
  ['taken out of the page', (tab) => tab.remove('chat')],
  ['made another way', (tab) => tab.remake('chat')],
];
for (const [what, lose] of losses) {
  test(`4. a chat ${what} gives nothing until it is back, and is then told as it stands`, async ({ page, fake }) => {
    const opened: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest()) opened.push(request.url());
    });
    const tab = fake.tab(page);
    await openLive(page);
    const reader = await startReader(page);
    await tab.to(6000);
    const before = await reader.heard();
    expect(saidIn(before)).toEqual(upTo(6000));

    await lose(tab);
    expect(await reader.whole()).toBe(false);
    await tab.to(17_000);
    expect(await reader.whole()).toBe(false);
    expect(await reader.heard()).toEqual(before);

    await tab.restore('chat');
    expect(await reader.whole()).toBe(true);
    const after = (await reader.heard()).slice(before.length);
    expect(after.map(({ kind }) => kind)).toEqual(['stood']);
    expect(saidIn(after)).toEqual(upTo(17_000));
    expect(after[0]?.lines[0]?.n).toBe(upTo(6000).length + 1);
    expect(opened).toHaveLength(1);
  });
}

test('4. with every class name another, the next lines come, each once', async ({ page, fake }) => {
  await openLive(page);
  const reader = await startReader(page);
  await fake.tab(page).rename();
  await fake.tab(page).to(17_000);
  expect(await reader.whole()).toBe(true);
  const events = await reader.heard();
  expect(events.map(({ kind }) => kind)).toEqual(['stood', 'came']);
  expect(saidIn(events)).toEqual(upTo(17_000));
});
