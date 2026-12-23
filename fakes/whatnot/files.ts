// What the fake serves: its page, and the files the page asks for,
// which lie in page/.
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import ts from 'typescript';
import { host } from './addresses';
import type { Changes } from './changes';
import type { Make } from './make';
import type { Stand } from './stand';

/** What a test moves in a tab: where its show stands, and its changes. */
export type Told = { readonly stand: Stand; readonly changes: Changes };

/** What the page is drawn from. It comes with the page, as data. */
export type Start = {
  readonly live: string;
  readonly elsewhere: string;
  readonly picture: 1080 | 720;
  readonly planted: { readonly email: string; readonly token: string };
  readonly told: Told;
  /** What the live screen is drawn from, in the hand-made one's place. */
  readonly make?: Make | undefined;
};

type Answer = { readonly contentType: string; readonly body: string };

const folder = join(import.meta.dirname, 'page');
const base = `${host}/made-up`;

const script = (source: string) =>
  ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true } }).outputText;

// How a file of page/ is served, by its ending.
const kinds: Readonly<Record<string, { readonly ending: string; readonly contentType: string; readonly made?: (source: string) => string }>> = {
  '.ts': { ending: '.js', contentType: 'text/javascript; charset=utf-8', made: script },
  '.css': { ending: '.css', contentType: 'text/css; charset=utf-8' },
  '.svg': { ending: '.svg', contentType: 'image/svg+xml' },
};

function read(): ReadonlyMap<string, Answer> {
  const found = new Map<string, Answer>();
  for (const name of readdirSync(folder)) {
    const kind = kinds[extname(name)];
    if (!kind) throw new Error(`The fake Whatnot does not know how to serve ${name}.`);
    const source = readFileSync(join(folder, name), 'utf8');
    found.set(`${base}/${name.slice(0, -extname(name).length)}${kind.ending}`, { contentType: kind.contentType, body: kind.made?.(source) ?? source });
  }
  return found;
}

let kept: ReadonlyMap<string, Answer> | undefined;

/** The page's own files, each by its address. */
export function files(): ReadonlyMap<string, Answer> {
  kept ??= read();
  return kept;
}

/** The one page, for whatever address a tab opens. */
export function pageFor(start: Start): Answer {
  // No word of a show can end the script that carries it.
  const data = JSON.stringify(start).replaceAll('<', '\\u003c');
  // What a saved copy must drop, on the hand-made page alone.
  const planted = start.make ? [] : ['<meta charset="utf-8">', '<script>window.madeUp = true;</script>'];
  return {
    contentType: 'text/html; charset=utf-8',
    // No white space between them: it would be texts in the page.
    body: [
      '<!doctype html><html lang="en"><head>',
      ...planted,
      '<title>Made-up Whatnot</title>',
      `<link rel="stylesheet" href="${base}/look.css">`,
      `<script type="application/json">${data}</script>`,
      `<script type="module" src="${base}/main.js"></script>`,
      '</head><body></body></html>',
    ].join(''),
  };
}
