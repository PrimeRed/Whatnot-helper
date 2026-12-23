// The helper's background part as a test drives it, through Chrome's
// debugging protocol. For `loaded` alone.
import { expect, type BrowserContext, type Worker } from '@playwright/test';

type Version = { readonly versionId: string; readonly scriptURL: string; readonly status: string; readonly runningStatus: string };

export type Background = {
  /** Runs code in it, and wakes it first where it sleeps. */
  run(code: string): Promise<unknown>;
  /** Stops it, and sees it gone. */
  stop(): Promise<void>;
  /** Does what puts a new one in its place, and waits for that one. */
  renewed(change: () => Promise<unknown>): Promise<void>;
};

/** The background part of the extension with this id, once it is there. */
export async function backgroundOf(context: BrowserContext, id: string): Promise<Background> {
  const scopeURL = `chrome-extension://${id}/`;
  // The tab that the browser opens with. Chrome tells it of every
  // extension's background part.
  const page = context.pages()[0] ?? (await context.newPage());
  const session = await context.newCDPSession(page);
  const versions = new Map<string, Version>();
  session.on('ServiceWorker.workerVersionUpdated', (told) => {
    for (const version of told.versions) if (version.scriptURL.startsWith(scopeURL)) versions.set(version.versionId, version);
  });
  await session.send('ServiceWorker.enable');

  const standing = () => [...versions.values()].find(({ status }) => status === 'activated');
  const inState = (state: string) => expect.poll(() => standing()?.runningStatus, `the background part is ${state}`).toBe(state);
  const handle = (): Worker => {
    const worker = context.serviceWorkers().find((one) => one.url().startsWith(scopeURL));
    if (!worker) throw new Error('Chrome has no background part of the helper.');
    return worker;
  };

  await inState('running');
  return {
    async run(code) {
      // Playwright's handle gives no answer while the part sleeps.
      await session.send('ServiceWorker.startWorker', { scopeURL });
      await inState('running');
      return handle().evaluate(code);
    },
    async stop() {
      const version = standing();
      if (version) await session.send('ServiceWorker.stopWorker', { versionId: version.versionId });
      await inState('stopped');
    },
    async renewed(change) {
      const before = standing()?.versionId;
      await change();
      await expect.poll(() => standing()?.versionId ?? before, 'a new background part stands').not.toBe(before);
      await inState('running');
    },
  };
}
