// Acceptance line 6 of docs/modules/screen.md: a feature gets its
// place, and only its own.
import { expect } from '@playwright/test';
import { area, boxOf, buttonOf, fillAll, PLACES, test } from './with-screen';

const WHERE = { status: 'Status', run: 'Actions', chat: 'Chat', questions: 'Chat', stop: 'Helper', tools: 'Helper' } as const;

test('6. what is drawn in a place shows, in its area', async ({ page, helper }) => {
  expect(await helper.early()).toBe('none');
  await fillAll(helper);
  for (const place of PLACES) await expect(area(page, WHERE[place]).getByRole('button', { name: place, exact: true })).toBeVisible();
  expect(await helper.fill('chat', 'another')).toBe('taken');
  await expect(buttonOf(page, 'another')).toHaveCount(0);
});

test("6. after the filler's life the place is empty, its styles are gone, and it is filled anew", async ({ page, helper }) => {
  const red = 'button { color: rgb(255, 0, 0) }';
  await helper.fill('chat', 'first', red);
  await helper.fill('run', 'beside');
  await expect(buttonOf(page, 'first')).toHaveCSS('color', 'rgb(255, 0, 0)');
  await helper.leave('chat');
  await expect(buttonOf(page, 'first')).toHaveCount(0);
  await expect(buttonOf(page, 'beside')).not.toHaveCSS('color', 'rgb(255, 0, 0)');
  expect(await helper.fill('chat', 'second')).toBe('ok');
  await expect(buttonOf(page, 'second')).toBeVisible();
});

test('6. a place that nobody filled shows nothing', async ({ page, helper }) => {
  await helper.fill('chat', 'chat');
  // With `questions` empty, `chat` has the side whole.
  const [side, place] = [await boxOf(area(page, 'Chat')), await boxOf(buttonOf(page, 'chat').locator('..'))];
  expect(place).toEqual(side);
  await expect(area(page, 'Actions').getByRole('button')).toHaveCount(0);
  await expect(area(page, 'Actions')).toHaveText('');
});

for (const [grows, least] of [[300, 200], [600, 88]] as const) {
  test(`6. beside a place that has grown to ${String(grows)}, \`chat\` keeps at least 88 px, and \`questions\` stays`, async ({ page, helper }) => {
    await helper.fill('chat', 'chat');
    await helper.fill('questions', 'questions');
    const place = (name: string) => boxOf(buttonOf(page, name).locator('..'));
    const before = await place('questions');
    // As `write` of `chat-box` will lie: under the chat, as high as what it holds.
    await buttonOf(page, 'chat').evaluate((button, high) => {
      const beside = document.createElement('div');
      beside.style.height = `${String(high)}px`;
      button.parentElement?.after(beside);
    }, grows);
    const chat = await place('chat');
    expect(chat.height).toBeGreaterThanOrEqual(least);
    const over = Math.max(0, 88 + grows + before.height - 950);
    expect(await area(page, 'Chat').evaluate((side) => side.scrollHeight - side.clientHeight)).toBeCloseTo(over, 0);
    expect((await place('questions')).top).toBeCloseTo(before.top + over, 0);
  });
}
