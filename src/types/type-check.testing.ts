// Runs the type check on a small piece of code, for the tests of this
// module. The piece is checked under the project's own tsconfig.json,
// as a file of src/types/ that is never written to the disk.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const face = join(here, 'index.ts');
const piece = join(here, 'piece.ts');

const { config } = ts.readConfigFile(join(root, 'tsconfig.json'), (file) => readFileSync(file, 'utf8')) as { config: unknown };
const { options } = ts.parseJsonConfigFileContent(config, { ...ts.sys, readDirectory: () => [] }, root);

/** What the type check refuses: the code of its error, and the line it stands on. */
export interface Refusal {
  readonly code: number;
  readonly line: string;
}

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
  return ts.createProgram([...files.keys()], options, host);
}

function refusals(files: ReadonlyMap<string, string>, file: string): Refusal[] {
  const checked = program(files);
  const source = checked.getSourceFile(file);
  return ts.getPreEmitDiagnostics(checked, source).map(({ code, start = 0 }) => {
    const text = source?.text ?? '';
    const from = text.lastIndexOf('\n', start - 1) + 1;
    return { code, line: text.slice(from).split('\n', 1)[0]?.trim() ?? '' };
  });
}

/** What the type check refuses in a piece of code. */
export function check(code: string): Refusal[] {
  return refusals(new Map([[piece, code]]), piece);
}

/** What it refuses in the face itself, once `change` has rewritten its text. */
export function checkFace(change: (text: string) => string): Refusal[] {
  const text = readFileSync(face, 'utf8');
  const changed = change(text);
  if (changed === text) throw new Error('The change found nothing to change in index.ts.');
  return refusals(new Map([[face, changed]]), face);
}

/** The names in a union of texts that the face exports, such as `AskKind`. */
export function namesIn(type: string): string[] {
  const checked = program(new Map([[face, readFileSync(face, 'utf8')]]));
  const checker = checked.getTypeChecker();
  const source = checked.getSourceFile(face);
  const module = source && checker.getSymbolAtLocation(source);
  const found = module && checker.getExportsOfModule(module).find((symbol) => symbol.name === type);
  if (!found) throw new Error(`index.ts exports no ${type}.`);
  const names = checker.getDeclaredTypeOfSymbol(found);
  return (names.isUnion() ? names.types : [names]).flatMap((one) => (one.isStringLiteral() ? [one.value] : []));
}
