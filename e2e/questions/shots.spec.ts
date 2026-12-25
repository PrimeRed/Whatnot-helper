// The pictures of this module: the list with none open, with questions,
// with one cut at three lines, and with the chat off.
// `pnpm -s screenshot questions` says where they go.
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { standard } from '../../fakes/whatnot/index';
import { openQuestions, tickOf } from './hands';
import { count, list, off, showOf, test } from './with-questions';

const LONG = `does it come with ${'the box, the papers and the spare links, '.repeat(24)}`.trim();
test.use({ plays: showOf([
  ...standard.happenings,
  { at: 121_000, kind: 'say', who: 'copperkettle9', text: 'what size is the case' },
  { at: 130_000, kind: 'say', who: 'mossy_gate', text: LONG },
]) });

test('the list with none, with questions, with one cut, and with the chat off', async ({ page, fake }, info) => {
  const shot = (name: string) => page.screenshot({ path: join(process.env.SHOTS_DIR ?? info.outputDir, `${name}.png`) });
  await expect(list(page)).toHaveText('No open questions.');
  await shot('none-open');
  await fake.tab(page).to(121_000);
  await expect(count(page)).toHaveText('4 open');
  await tickOf(openQuestions(page).first()).click();
  await expect(count(page)).toHaveText('3 open');
  await shot('questions');
  await fake.tab(page).to(130_000);
  await expect(count(page)).toHaveText('4 open');
  await shot('cut-at-three-lines');
  await fake.tab(page).remove('chat');
  await expect(off(page)).toBeVisible({ timeout: 15_000 });
  await shot('chat-off');
});
