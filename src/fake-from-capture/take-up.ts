// The command `pnpm -s captured`: takes the latest copy up into the
// fake's page, or compares two. It reads one folder and writes the other.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Result } from '@/types';
import { latestFirst, make, type Make, pageOf } from './make';
import { type Map, places } from './map';
import { outlineOf } from './outline';
import { read, type Saved } from './read';
import { comparisonOf, passedOver, reportOf } from './report';
import { type El, nodeAt, type Txt } from './tree';

export type Folders = { captures: string; captured: string };
/** What the command prints, and the code that it ends with. */
export type Told = { code: 0 | 1; lines: string[] };

const NOTHING = 'Nothing was written.';
const failed = (...lines: string[]): Told => ({ code: 1, lines });

export function takeUp({ captures, captured }: Folders, map: Map, names: readonly string[] = []): Told {
  const files = existsSync(captures) ? readdirSync(captures).filter((name) => name !== 'README.md').sort() : [];
  if (names.length > 0) return compared(captures, files, map, names);

  const copies: Saved[] = [];
  for (const name of files) {
    const saved = opened(captures, name);
    if (!saved.ok) return failed(saved.reason, NOTHING);
    copies.push(saved.value);
  }
  const { page, passed } = pageOf(copies, map);
  if (!page) return { code: 0, lines: ['No copy in captures/ yet.'] };
  const result = make(copies, map);
  if (!result.ok) {
    const { place, found } = result.reason;
    return failed(`In ${page.name} the map finds \`${place}\` ${String(found)} times, and has to find it once.`, ...passedOver(passed), NOTHING);
  }

  const made = result.value;
  const [makeFile, outlineFile] = [join(captured, 'make.json'), join(captured, 'outline.txt')];
  const next = { make: `${JSON.stringify(made)}\n`, outline: `${outlineOf(page.root, undefined, notesOf(page.root, made)).lines.join('\n')}\n` };
  const held = existsSync(makeFile) ? readFileSync(makeFile, 'utf8') : undefined;
  if (held === next.make && existsSync(outlineFile) && readFileSync(outlineFile, 'utf8') === next.outline) {
    return { code: 0, lines: [`Nothing to do: fakes/captured/ is already of ${page.name}.`, ...passedOver(passed)] };
  }

  const old = held === undefined ? undefined : (JSON.parse(held) as Make);
  const oldCopy = copies.find(({ name }) => name === old?.copy);
  const lines = reportOf({ copy: page, made, passed, before: old && { copy: oldCopy, made: old } }, map);
  mkdirSync(captured, { recursive: true });
  writeFileSync(makeFile, next.make);
  writeFileSync(outlineFile, next.outline);
  return { code: 0, lines };
}

function compared(captures: string, files: readonly string[], map: Map, names: readonly string[]): Told {
  const [earlier, later] = names;
  if (earlier === undefined || later === undefined || names.length > 2) {
    return failed('Give no name, to take the latest copy up, or the names of two copies in captures/, to compare them.');
  }
  const copies: Saved[] = [];
  for (const name of [earlier, later]) {
    if (!files.includes(name)) return failed(`${name} is not in captures/.`);
    const saved = opened(captures, name);
    if (!saved.ok) return failed(saved.reason);
    copies.push(saved.value);
  }
  // Whichever was named first, the later one is set against the earlier.
  const [last, first] = latestFirst(copies);
  return { code: 0, lines: first && last ? comparisonOf(first, last, map) : [] };
}

/** A copy read, or why the file is none. */
function opened(captures: string, name: string): { ok: true; value: Saved } | { ok: false; reason: string } {
  const saved: Result<Saved, { kind: 'no-top' } | { kind: 'bad-line'; line: number }> = read(name, readFileSync(join(captures, name), 'utf8'));
  if (saved.ok) return saved;
  const { reason } = saved;
  return { ok: false, reason: `${name} is no copy: ${reason.kind === 'no-top' ? 'it does not begin as Capture writes one' : `its line ${String(reason.line)} is out of form`}.` };
}

/** The names of the places, each at the thing in the copy that it is. */
function notesOf(root: El, { page }: Make): ReadonlyMap<El | Txt, readonly string[]> {
  const notes = new Map<El | Txt, string[]>();
  for (const place of places) {
    const spot = page.spots[place];
    const node = spot && nodeAt(root, spot.way);
    if (node) notes.set(node, [...(notes.get(node) ?? []), place]);
  }
  return notes;
}
