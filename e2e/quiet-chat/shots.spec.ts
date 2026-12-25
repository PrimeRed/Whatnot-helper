// The pictures of this module: the chat with the joins left out, with
// them shown, while the seller reads further up, and with the chat off.
// `pnpm -s screenshot quiet-chat` says where they go.
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { standard } from '../../fakes/whatnot/index';
import { chat, jump, says, showOf, test, theJoins, wheel } from './with-quiet-chat';

test.use({ kept: { joins: false }, plays: showOf([...says(0, 30), ...standard.happenings, ...says(130_000, 3, 31)]) });

test('the chat, without joins, with them, while reading, and off', async ({ page, fake }, info) => {
  const shot = (name: string) => page.screenshot({ path: join(process.env.SHOTS_DIR ?? info.outputDir, `${name}.png`) });
  await fake.tab(page).to(120_000);
  await expect(chat(page)).toContainText('good night all, see you on Friday');
  await shot('joins-left-out');
  await theJoins(page).click();
  await expect(chat(page)).toContainText('lastlight_jo joined');
  await shot('joins-shown');
  await theJoins(page).click();
  await wheel(page, -300);
  await fake.tab(page).to(130_000);
  await expect(jump(page)).toHaveText('3 new');
  await shot('reading');
  await jump(page).click();
  await fake.tab(page).remove('chat');
  await expect(chat(page).getByText('The chat is off.')).toBeVisible({ timeout: 15_000 });
  await shot('chat-off');
});
