// Acceptance line 3 of docs/modules/quiet-chat.md: a new message does
// not move the chat while the seller has scrolled back to read.
import { expect, type Page } from '@playwright/test';
import { theSwitch } from '../screen/hands';
import { expectNewest, expectStill, focused, jump, joinsOf, list, says, showOf, shown, standsAt, test, theJoins, wheel } from './with-quiet-chat';

// Above those in sight: lines that wrap anew as the list gets wider, and
// a join that shows with the switch.
const long = says(0, 20, 51).map((one, at) => (one.kind === 'say' ? { ...one, text: `${one.text} ${'and more of it '.repeat(20 + 3 * at)}`.trim() } : one));
const mixed = [...says(2000, 20, 311), ...joinsOf(2000, 12, 3), ...says(2000, 20, 331)];
test.use({ kept: { joins: false }, plays: showOf([
  ...says(0, 50),
  ...joinsOf(0, 1, 0),
  ...long,
  ...says(0, 220, 71),
  ...joinsOf(0, 2),
  ...says(0, 10, 291),
  ...says(1000, 10, 301),
  ...mixed,
  ...says(3000, 1, 351),
]) });
const LINE = 'tidewater_lee line';

test('3. the newest line is at the foot as the page opens, and after each step', async ({ page, fake }) => {
  await expectNewest(page, `${LINE} 300`);
  expect(await shown(page)).toHaveLength(300);
  await fake.tab(page).to(1000);
  await expectNewest(page, `${LINE} 310`);
  await fake.tab(page).to(2000);
  await expectNewest(page, `${LINE} 350`);
});

test('3. after one notch of the wheel nothing in sight moves, whatever comes', async ({ page, fake, helper }) => {
  await expectNewest(page, `${LINE} 300`);
  const before = await wheel(page, -100);
  await expect(jump(page)).toHaveText('Jump to newest');
  await fake.tab(page).to(1000);
  await expect(jump(page)).toHaveText('10 new');
  await expectStill(page, before);
  await fake.tab(page).to(2000);
  await expect(jump(page)).toHaveText('50 new');
  await expectStill(page, before);
  await theJoins(page).click();
  await expect(jump(page)).toHaveText('62 new');
  await expectStill(page, before);
  await theJoins(page).click();
  await expect(jump(page)).toHaveText('50 new');
  await expectStill(page, before);
  await helper.say('Some made-up news of the helper.');
  await expectStill(page, before);
  await helper.unsay('Some made-up news of the helper.');
  await expectStill(page, before);
  await expect(jump(page)).toHaveText('50 new');
});

const ways: [string, (page: Page) => Promise<unknown>, string][] = [
  ['a press of the button', (page) => jump(page).click(), 'log'],
  ['Enter on the button', (page) => jump(page).press('Enter'), 'log'],
  ['Space on the button', (page) => jump(page).press('Space'), 'log'],
  ['the End key in the list', (page) => list(page).press('End'), 'log'],
  ['the wheel turned down to the end', (page) => wheel(page, 5000), 'dialog'],
];
for (const [what, go, focus] of ways) {
  test(`3. ${what} brings the newest line to the foot, and takes the button away`, async ({ page, fake }) => {
    await wheel(page, -400);
    await fake.tab(page).to(2000);
    await expect(jump(page)).toHaveText('50 new');
    await go(page);
    await expectNewest(page, `${LINE} 350`);
    expect(await focused(page)).toBe(focus);
    await fake.tab(page).to(3000);
    await expectNewest(page, `${LINE} 351`);
  });
}

test('3. two minutes after the last scroll it goes back to the newest by itself', async ({ page, fake, helper }) => {
  await wheel(page, -400);
  await fake.tab(page).to(2000);
  await expect(jump(page)).toHaveText('50 new');
  expect(await helper.twoMinutes()).toBe(true);
  await expectNewest(page, `${LINE} 350`);
  expect(await focused(page)).toBe('dialog');
  expect(await helper.twoMinutes()).toBe(false);
});

test('3. while following, a line in the notice and a turn of the switch leave the newest at the foot', async ({ page, helper }) => {
  await expectNewest(page, `${LINE} 300`);
  await helper.say('Some made-up news of the helper.');
  await expectNewest(page, `${LINE} 300`);
  await theJoins(page).click();
  expect((await shown(page)).slice(-11, -9)).toEqual(['viewer2 joined', `${LINE} 291`]);
  await expectNewest(page, `${LINE} 300`);
  await helper.unsay('Some made-up news of the helper.');
  await expectNewest(page, `${LINE} 300`);
});

test('3. the list is as it was after a while on Whatnot\'s own screen, with lines that came meanwhile', async ({ page, fake }) => {
  await theSwitch(page).click();
  await expect(list(page)).toBeHidden();
  await fake.tab(page).to(1000);
  await theSwitch(page).click();
  await expectNewest(page, `${LINE} 310`);
  const before = await wheel(page, -400);
  await theSwitch(page).click();
  await expect(list(page)).toBeHidden();
  await fake.tab(page).to(2000);
  await theSwitch(page).click();
  await expect(jump(page)).toHaveText('40 new');
  await expectStill(page, before);
});

test.describe("3. with `store`'s answer that the joins show", () => {
  test.use({ kept: { joins: true } });

  test('come after the first `stood`, the newest is still at the foot, and no button shows', async ({ page, helper }) => {
    await expectNewest(page, `${LINE} 300`);
    expect(await shown(page)).toHaveLength(300);
    await helper.answer();
    await expect(theJoins(page)).toBeChecked();
    await expect.poll(async () => (await shown(page)).length).toBe(303);
    await expectNewest(page, `${LINE} 300`);
    expect((await standsAt(page)).last).toBe(`${LINE} 300`);
  });
});
