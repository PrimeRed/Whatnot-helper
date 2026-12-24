// For this module's own tests: the fake Whatnot drawn from the project's
// own make, with no extension, and the reader in a world of its own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as base, type Page } from '@playwright/test';
import { build } from 'vite';
import { addresses, attach, nowhere, standard, type Fake, type Happening, type Make, type Show } from '../../fakes/whatnot/index';
import type { Chat, Line } from '../../src/page-chat/index';

const make = JSON.parse(readFileSync(join(import.meta.dirname, '../../fakes/captured/make.json'), 'utf8')) as Make;

/** A join's words on Whatnot's page, as the owner gave them. */
export const JOINED = 'joined 👋';

// The fake words its own join `joined`, with no hand. Whatnot makes a
// join as it makes a message, and so does the make: a message with a
// join's words is the join that Whatnot's page would have.
const asWhatnot = (happening: Happening): Happening => (happening.kind === 'join' ? { at: happening.at, kind: 'say', who: happening.who, text: JOINED } : happening);
export const show: Show = { ...standard, happenings: standard.happenings.map(asWhatnot) };

/** A line without its number. */
export type Said = Line extends infer One ? (One extends Line ? Omit<One, 'n'> : never) : never;

/** What the reader should give for a happening, or nothing where it is no line of the chat. */
export function saidBy(happening: Happening): Said[] {
  if (happening.kind === 'say') return [happening.text === JOINED ? { kind: 'join', who: happening.who } : { kind: 'say', who: happening.who, text: happening.text }];
  return happening.kind === 'notice' ? [{ kind: 'notice', text: happening.text }] : [];
}

function unnumbered(line: Line): Said {
  switch (line.kind) {
    case 'say':
      return { kind: line.kind, who: line.who, text: line.text };
    case 'join':
      return { kind: line.kind, who: line.who };
    case 'notice':
      return { kind: line.kind, text: line.text };
  }
}

/** The lines of some events in one list, without their numbers. */
export const saidIn = (events: readonly Chat[]): Said[] => events.flatMap(({ lines }) => lines.map(unnumbered));

let bundled: Promise<string> | undefined;

/** The reader and all that it imports, as one script. */
async function bundle(): Promise<string> {
  const made = await build({
    configFile: false,
    logLevel: 'error',
    resolve: { alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) } },
    build: { write: false, minify: false, target: 'es2023', lib: { entry: join(import.meta.dirname, 'reader.ts'), formats: ['iife'], name: 'reader' } },
  });
  const [first] = [made].flat();
  const script = first && 'output' in first ? first.output[0].code : undefined;
  if (script === undefined) throw new Error('Vite made no bundle of the reader.');
  return script;
}

export type Reader = {
  /** Every event that the reader has told, in order. */
  heard(): Promise<Chat[]>;
  /** What `page-health` says of the chat. */
  whole(): Promise<boolean>;
};

/** Starts the reader in a world of its own in the page. */
export async function startReader(page: Page): Promise<Reader> {
  bundled ??= bundle();
  const script = await bundled;
  const session = await page.context().newCDPSession(page);
  const { frameTree } = await session.send('Page.getFrameTree');
  const { executionContextId: contextId } = await session.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id, worldName: 'page-chat' });
  const run = async (expression: string): Promise<unknown> => {
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', { expression, contextId, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await run(script);
  return {
    heard: async () => (await run('reader.heard')) as Chat[],
    whole: async () => (await run("reader.whole('chat')")) as boolean,
  };
}

export const test = base.extend<{ plays: Show; fake: Fake }>({
  proxy: nowhere,
  plays: [show, { option: true }],
  fake: async ({ context, plays }, use) => {
    await use(await attach(context, { show: plays, make }));
  },
});

/** Opens the fake's live screen, and waits until it is drawn. */
export async function openLive(page: Page): Promise<void> {
  await page.goto(addresses.live);
  await expect(page.locator('section > h2 + section form')).toHaveCount(1);
}
