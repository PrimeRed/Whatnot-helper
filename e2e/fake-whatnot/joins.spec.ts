// Acceptance line 13: a join reads as on Whatnot's page.
import { expect, test as bare } from '@playwright/test';
import { attach, nowhere, standard, type Tab } from '../../fakes/whatnot/index';
import { make } from './made-up-make';
import { JOINED, openLive, placeOf, test, textsIn } from './with-fake';

/** Who joined, and who wrote no more than "joined", each with the words of their line, in the show's order. */
const expected = standard.happenings.flatMap((happening) => {
  if (happening.kind === 'join') return [[happening.who, 'joined 👋']];
  return happening.kind === 'say' && happening.text === 'joined' ? [[happening.who, 'joined']] : [];
});
const joining = (words = '') => words.startsWith('joined');

test.describe('13. each join reads as on Whatnot, and the message "joined" as it was written', () => {
  test('the standard show has both', () => {
    expect(expected.filter(([, words]) => words === JOINED).length).toBeGreaterThanOrEqual(20);
    expect(expected.filter(([, words]) => words === 'joined')).toHaveLength(1);
  });

  const chats: Record<string, (tab: Tab) => Promise<void>> = {
    'as it was made': () => Promise.resolve(),
    remade: (tab) => tab.remake('chat'),
  };
  for (const [chat, change] of Object.entries(chats)) {
    test(`on the hand-made page, the chat ${chat}`, async ({ page, fake }) => {
      await openLive(page);
      const tab = fake.tab(page);
      await change(tab);
      await tab.to(120_000);
      const texts = (await textsIn(placeOf(page, 'chat'))).map(({ words }) => words);
      // A name stands right before its line's words.
      expect(texts.flatMap((words, at) => (joining(words) ? [[texts[at - 1], words]] : []))).toEqual(expected);
    });
  }
});

bare.describe('13. on a make', () => {
  bare.use({ proxy: nowhere });

  bare('each join has the words at its spot, and the message its own', async ({ page, context }) => {
    const fake = await attach(context, { make });
    await openLive(page);
    await fake.tab(page).to(120_000);
    // This make has the name of who joined in a label, and a message's in its first `div`.
    const lines = await page
      .getByRole('log')
      .locator('> li')
      .evaluateAll((all) => all.map((line) => [line.getAttribute('aria-label') ?? line.querySelector('div')?.textContent, line.querySelector('em, div ~ div')?.textContent]));
    expect(lines.filter(([, words]) => joining(words ?? ''))).toEqual(expected);
  });
});
