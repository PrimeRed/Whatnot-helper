// Acceptance line 3: after the background part has slept and woken,
// the page's script still gets its answers (L2).
import { expect, type Page } from '@playwright/test';
import { addresses } from '../../fakes/whatnot/index';
import { follow, MARK, openOn, test } from './with-helper';

/** The background parts that run, by what Chrome tells of all that runs in it. */
async function running(page: Page): Promise<string[]> {
  const session = await page.context().newCDPSession(page);
  const { targetInfos } = await session.send('Target.getTargets');
  await session.detach();
  return targetInfos.filter(({ type }) => type === 'service_worker').map(({ url }) => url);
}

test.describe('3. the background part sleeps and wakes', () => {
  test("the page's script gets its answer from one that had slept", async ({ helper }) => {
    const page = await openOn(helper);
    const one = [expect.stringMatching(/^chrome-extension:\/\/[a-p]{32}\/background\.js$/)];
    expect(await running(page)).toEqual(one);
    await helper.inBackground('globalThis.madeUp = "from before"');
    await helper.sleep();
    expect(await running(page)).toEqual([]);

    await follow(page);
    await expect(page).toHaveURL(addresses.elsewhere);
    await expect(helper.mark(page)).not.toHaveAttribute(MARK);
    // The other screen asks nothing, and so wakes nothing.
    expect(await running(page)).toEqual([]);

    await follow(page);
    await expect(helper.mark(page)).toHaveAttribute(MARK, 'on');
    expect(await running(page)).toEqual(one);
    // It is a new start, and not the one from before.
    expect(await helper.inBackground('typeof globalThis.madeUp')).toBe('undefined');
  });
});
