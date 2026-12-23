// The one way in which an end-to-end test loads the built helper: in a
// browser and a profile of its own, whose only way out leads nowhere,
// with the fake Whatnot attached (L5). What each part of it is for:
// docs/modules/shell.md, Interface.
import { createHash } from 'node:crypto';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { attach, nowhere, type Fake, type Options } from '../../fakes/whatnot/index';
import { backgroundOf } from './background';
import { runInScript } from './script';

/** Where the build puts the helper. */
export const built = fileURLToPath(new URL('../../.output/chrome-mv3', import.meta.url));

export type LoadedOptions = Options & {
  /** The folder of a second extension, to load beside the helper. */
  readonly beside?: string;
};

export type Loaded = {
  /** The browser with the built helper and the fake. A test opens its own tabs in it. */
  readonly context: BrowserContext;
  readonly fake: Fake;
  /** The page's root element, which bears the mark. */
  mark(page: Page): Locator;
  /** Runs code in the world of the page's script, and gives what it comes to. */
  inScript(page: Page, code: string): Promise<unknown>;
  /** Runs code in the background part, which it wakes, and gives what it comes to. */
  inBackground(code: string): Promise<unknown>;
  /** Stops the background part, as Chrome does with an idle one, and sees it gone. */
  sleep(): Promise<void>;
  /** The extension reloads, as at an update. */
  reload(): Promise<void>;
  /** The browser restarts, with the same profile and options. This one is closed. */
  again(): Promise<Loaded>;
  /** Closes the browser, and removes the profile. */
  close(): Promise<void>;
};

/** Loads the built helper in a new, empty profile. */
export async function loaded(options: LoadedOptions = {}): Promise<Loaded> {
  return openIn(await mkdtemp(join(tmpdir(), 'whatnot-helper-')), options);
}

async function openIn(profile: string, options: LoadedOptions): Promise<Loaded> {
  const { beside, ...ofFake } = options;
  const folders = [built, ...(beside === undefined ? [] : [beside])].join(',');
  const context = await chromium.launchPersistentContext(profile, {
    // The whole browser, without a window: the smaller one that tests
    // get by default loads no extension.
    channel: 'chromium',
    proxy: nowhere,
    args: [`--disable-extensions-except=${folders}`, `--load-extension=${folders}`],
  });
  const close = async () => {
    await context.close();
    await rm(profile, { recursive: true, force: true });
  };
  const started = async () => {
    const id = await idOf(built);
    return { id, fake: await attach(context, ofFake), background: await backgroundOf(context, id) };
  };
  // The caller has nothing to close where this fails: a make that the
  // fake refuses is one way.
  const { id, fake, background } = await started().catch(async (fault: unknown) => {
    await close();
    throw fault;
  });

  return {
    context,
    fake,
    mark: (page) => page.locator(':root'),
    inScript: (page, code) => runInScript(page, id, code),
    inBackground: (code) => background.run(code),
    sleep: () => background.stop(),
    async reload() {
      await allowReload(context);
      await background.renewed(() => background.run('chrome.runtime.reload()'));
    },
    async again() {
      await context.close();
      return openIn(profile, options);
    },
    close,
  };
}

/** The id that Chrome makes for an extension from the folder it is loaded from. */
async function idOf(folder: string): Promise<string> {
  const sum = createHash('sha256').update(await realpath(folder)).digest('hex');
  // Chrome writes the sixteen digits as the letters a to p.
  return sum.slice(0, 32).replaceAll(/./g, (digit) => 'abcdefghijklmnop'.charAt(Number.parseInt(digit, 16)));
}

/** Without developer mode, Chrome switches an unpacked extension off at its reload. */
async function allowReload(context: BrowserContext): Promise<void> {
  const page = await context.newPage();
  await page.goto('chrome://extensions');
  await page.evaluate('chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true })');
  await page.close();
}
