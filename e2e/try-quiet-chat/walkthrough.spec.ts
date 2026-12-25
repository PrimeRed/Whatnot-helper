// Acceptance lines 1 to 4: the second phase, walked through as a seller
// will, on the fake drawn from the project's own make.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test as base, type JSHandle, type Locator, type Page } from '@playwright/test';
import { addresses, standard, type Happening, type Make } from '../../fakes/whatnot/index';
import { openQuestions, tickOf } from '../questions/hands';
import { helperScreen, theSwitch } from '../screen/hands';
import { loaded, type Loaded } from '../shell/loaded';

const MARK = 'data-whatnot-helper';
const WINDOW = { width: 1920, height: 950 };
const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;

const test = base.extend<{ helper: Loaded }>({
  helper: async ({}, use) => {
    const helper = await loaded({ make });
    await use(helper);
    await helper.close();
  },
});

type Of<Kind extends Happening['kind']> = Extract<Happening, { kind: Kind }>;
const ofKind = <Kind extends Happening['kind']>(kind: Kind) => standard.happenings.filter((one): one is Of<Kind> => one.kind === kind);

const says = ofKind('say');
const asked = says.filter(({ asks }) => asks === true).map(({ who, text }) => `${who} ${text}`);

/** The show's first sale: what is sold, when it ends, and who has it by then. */
function firstSale(): { item: string; end: number; winner: string } {
  const [start] = ofKind('start');
  if (!start) throw new Error('The standard show sells nothing.');
  const end = start.at + start.seconds * 1000;
  const last = ofKind('bid').findLast(({ at }) => at < end);
  if (!last) throw new Error('Nobody bids in the first sale of the standard show.');
  return { item: start.item, end, winner: last.who };
}
const sale = firstSale();

/** Where the show is let run to, up to its end: over the ten joins at one time, and to the first sale's end. */
const steps = [17_000, 40_000, sale.end, 66_000, 120_000];

/** The words by which the fake's own chat names the sale's winner, once it has: every text of its page with both names in it. */
const winnersNotice = (page: Page): Promise<string[]> => page.evaluate(({ item, winner }) => {
  // The helper's own words are in its shadow root, where this does not look.
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  while (texts.nextNode()) found.push(texts.currentNode.nodeValue ?? '');
  return found.filter((text) => text.includes(item) && text.includes(winner));
}, sale);

const unspaced = (text: string): string => text.replaceAll(/\s/g, '');

/** All that the chat should read by that time: messages and notices, and no join. */
function chatBy(ms: number, notice: readonly string[]): string {
  const lines = standard.happenings.flatMap((one) => {
    if (one.kind === 'say') return [{ at: one.at, words: one.who + one.text }];
    return one.kind === 'notice' ? [{ at: one.at, words: one.text }] : [];
  });
  // An auction ends before whatever else happens at that time.
  const won = notice.map((words) => ({ at: sale.end, words }));
  const all = [...lines.filter(({ at }) => at < sale.end), ...won, ...lines.filter(({ at }) => at >= sale.end)];
  return unspaced(all.filter(({ at }) => at <= ms).map(({ words }) => words).join(''));
}

/** The helper's one log, as a person reads it. */
const chatNow = async (page: Page): Promise<string> => unspaced(await helperScreen(page).getByRole('log').innerText());

/** The `video` that the fake plays its picture in: the page has a second, with none. */
const videoOf = (page: Page): Locator => page.locator('video').first();

type Box = { left: number; top: number; width: number; height: number };
const boxOf = (video: Locator): Promise<Box> => video.evaluate((element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
});

async function expectPlays(page: Page): Promise<void> {
  const now = () => videoOf(page).evaluate((video: HTMLVideoElement) => ({ paused: video.paused, time: video.currentTime }));
  const { time } = await now();
  await expect.poll(async () => (await now()).time).toBeGreaterThan(time);
  expect((await now()).paused).toBe(false);
}

/** The video in the centre, upright and as high as the window, none of it cut off, and playing. Gives its box. */
async function expectCentred(page: Page): Promise<Box> {
  await expect(async () => {
    const { left, top, width, height } = await boxOf(videoOf(page));
    expect(Math.abs(left + width / 2 - WINDOW.width / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(width - (height * 9) / 16)).toBeLessThanOrEqual(1);
    expect(Math.abs(height - WINDOW.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
  }).toPass({ timeout: 5000 });
  await expectPlays(page);
  return boxOf(videoOf(page));
}

/** The colour at the box's middle: in a picture of the screen, and in the video's own. */
async function middleOf(page: Page, { left, top, width, height }: Box): Promise<{ seen: number[]; own: number[] }> {
  const source = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`;
  return videoOf(page).evaluate(async (video: HTMLVideoElement, { from, x, y }) => {
    const middle = (picture: CanvasImageSource, wide: number, high: number, at: { x: number; y: number }): number[] => {
      const canvas = document.createElement('canvas');
      canvas.width = wide;
      canvas.height = high;
      const brush = canvas.getContext('2d');
      brush?.drawImage(picture, 0, 0);
      return [...(brush?.getImageData(Math.round(at.x), Math.round(at.y), 1, 1).data ?? [])];
    };
    const screen = new Image();
    screen.src = from;
    await screen.decode();
    return {
      seen: middle(screen, screen.width, screen.height, { x, y }),
      own: middle(video, video.videoWidth, video.videoHeight, { x: video.videoWidth / 2, y: video.videoHeight / 2 }),
    };
  }, { from: source, x: left + width / 2, y: top + height / 2 });
}

/** Whose element lies halfway between the video's place and the window's right edge, clear of the corner's box: the page is asked, and nothing pressed. */
const besideVideo = (page: Page, { left, width }: Box): Promise<string> => theSwitch(page).evaluate((button, [x, y]) => {
  const there = document.elementFromPoint(x, y);
  if (there === (button.getRootNode() as ShadowRoot).host) return "the helper's";
  return document.body.contains(there) ? "the page's" : "nobody's";
}, [(left + width + WINDOW.width) / 2, WINDOW.height / 2] as const);

/** Every `pause` that the page's `video`s hear from now on, those that are yet to come among them. */
const pausesIn = (page: Page): Promise<JSHandle<string[]>> => page.evaluateHandle(() => {
  const heard: string[] = [];
  window.addEventListener('pause', ({ type }) => heard.push(type), { capture: true });
  return heard;
});

test("1 to 4. the seller comes to the show, reads the quiet chat, ticks a question off, and goes to Whatnot's own screen and back", async ({ helper }) => {
  const page = await helper.context.newPage();
  await page.setViewportSize(WINDOW);
  const show = helper.fake.tab(page);

  await page.goto(addresses.elsewhere);
  // An ask of the test's own comes back after any that the script sent
  // as it started: a mark would be there by then.
  expect(await helper.inScript(page, "chrome.runtime.sendMessage({ kind: 'shell.hello' })")).toMatchObject({ ok: false });
  await expect(helper.mark(page)).not.toHaveAttribute(MARK);
  await expect(helperScreen(page)).toBeHidden();

  const loads: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) loads.push(request.url());
  });
  const pauses = await pausesIn(page);
  await page.getByRole('banner').getByRole('link').click();
  await expect(page).toHaveURL(addresses.live);
  await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
  await expect(helperScreen(page)).toBeVisible();
  const centre = await expectCentred(page);
  const { seen, own } = await middleOf(page, centre);
  // The video's own coding takes a little of a colour.
  for (const [light, share] of own.entries()) expect(Math.abs((seen[light] ?? Number.NaN) - share), `${String(seen)}, not ${String(own)}`).toBeLessThan(16);

  await expect(helperScreen(page).getByRole('log')).toHaveCount(1);
  await expect.poll(() => chatNow(page)).toBe(chatBy(0, []));
  for (const step of steps) {
    await show.to(step);
    const notice = await winnersNotice(page);
    expect(notice).toHaveLength(step < sale.end ? 0 : 1);
    await expect.poll(() => chatNow(page)).toBe(chatBy(step, notice));
    await expectPlays(page);
  }
  const whole = chatBy(120_000, await winnersNotice(page));
  // What the show has to hold for that to say something.
  expect(ofKind('join').length).toBeGreaterThanOrEqual(20);
  expect(says.filter(({ text }) => text === 'joined')).toHaveLength(1);
  expect(says.filter(({ text }) => text.includes('<script>'))).toHaveLength(1);

  expect(asked).toHaveLength(3);
  await expect(openQuestions(page)).toHaveCount(3);
  await expect(openQuestions(page)).toContainText(asked);
  await tickOf(openQuestions(page).first()).click();
  const open = asked.slice(1);
  await expect(openQuestions(page)).toHaveCount(2);
  await expect(openQuestions(page)).toContainText(open);
  expect(await chatNow(page)).toBe(whole);

  expect(await besideVideo(page, centre)).toBe("the helper's");
  await theSwitch(page).click();
  await expect(helperScreen(page)).toBeHidden();
  expect(await besideVideo(page, centre)).toBe("the page's");
  expect(await boxOf(videoOf(page))).not.toEqual(centre);
  await expectPlays(page);

  await theSwitch(page).click();
  await expect(helperScreen(page)).toBeVisible();
  await expectCentred(page);
  expect(await chatNow(page)).toBe(whole);
  await expect(openQuestions(page)).toHaveCount(2);
  await expect(openQuestions(page)).toContainText(open);

  expect(await pauses.jsonValue()).toEqual([]);
  expect(loads).toEqual([]);
  expect(helper.fake.refused()).toEqual([]);
});
