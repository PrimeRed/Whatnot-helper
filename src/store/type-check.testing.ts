// Runs the type check on the face of this module, for its tests, with
// a list of items and the two kinds in `types` that a test gives. The
// files stand in for those on the disk, and are never written there.
import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const types = join(root, 'src', 'types', 'index.ts');

const { config } = ts.readConfigFile(join(root, 'tsconfig.json'), (file) => readFileSync(file, 'utf8')) as { config: unknown };
const { options } = ts.parseJsonConfigFileContent(config, { ...ts.sys, readDirectory: () => [] }, root);

// The files of the disk do not change under a test: each is read once.
const read = new Map<string, ts.SourceFile | undefined>();

function program(files: ReadonlyMap<string, string>): ts.Program {
  const host = ts.createCompilerHost(options);
  const fromDisk = host.getSourceFile.bind(host);
  const onDisk = host.fileExists.bind(host);
  host.fileExists = (file) => files.has(file) || onDisk(file);
  host.getSourceFile = (file, language) => {
    const text = files.get(file);
    if (text !== undefined) return ts.createSourceFile(file, text, language);
    if (!read.has(file)) read.set(file, fromDisk(file, language));
    return read.get(file);
  };
  return ts.createProgram([...files.keys(), join(here, 'index.ts')], options, host);
}

// The list of asks in `types`, with these two kinds alone on it.
function asking(kinds: string): string {
  const text = readFileSync(types, 'utf8');
  const changed = text.replace(/type Asks = AskList<\{[\s\S]*?\n\}>;/, () => `type Asks = AskList<{\n${kinds}\n}>;`);
  if (changed === text) throw new Error('The list of asks was not found in the face of `types`.');
  return changed;
}

/**
 * What the type check refuses, as the file and the code of its error:
 * `items 2322`. `items` stands in for the project's own list, `kinds`
 * for the lines on the list of asks, and `piece` is code beside them.
 */
export function check({ items, kinds, piece = 'export {};' }: { items: string; kinds: string; piece?: string }): string[] {
  const files = new Map([[join(here, 'items.ts'), items], [types, asking(kinds)], [join(here, 'piece.ts'), piece]]);
  const checked = program(files);
  // Every file of the module that the face pulls in, under this list.
  const ours = checked.getSourceFiles().filter(({ fileName }) => dirname(fileName) === here);
  return ours.flatMap((file) =>
    ts.getPreEmitDiagnostics(checked, file).map(({ code }) => `${basename(file.fileName, '.ts')} ${String(code)}`));
}
