// The world of the page's script as a test reaches it, through Chrome's
// debugging protocol. For `loaded` alone.
import { expect, type Page } from '@playwright/test';

/** How long a page that has loaded may take to get its script. */
const SOON = 2000;

/** Runs code in the world that the extension with this id has in the page's top frame. */
export async function runInScript(page: Page, id: string, code: string): Promise<unknown> {
  const session = await page.context().newCDPSession(page);
  try {
    const { frameTree } = await session.send('Page.getFrameTree');
    let world: string | undefined;
    session.on('Runtime.executionContextCreated', ({ context }) => {
      const { frameId } = (context.auxData ?? {}) as { frameId?: string };
      if (context.origin === `chrome-extension://${id}` && frameId === frameTree.frame.id) world = context.uniqueId;
    });
    await session.send('Runtime.enable');
    await expect.poll(() => world, { message: "the page has no world of the helper's script", timeout: SOON }).toBeDefined();
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', {
      expression: code,
      uniqueContextId: world ?? '',
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  } finally {
    await session.detach();
  }
}
