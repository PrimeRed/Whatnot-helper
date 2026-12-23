// Runs the type check on a small piece of code, for the tests of this
// module. The piece is checked under the project's own tsconfig.json,
// as a file of src/router/ that is never written to the disk.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const piece = join(here, 'piece.ts');

const { config } = ts.readConfigFile(join(root, 'tsconfig.json'), (file) => readFileSync(file, 'utf8')) as { config: unknown };
const { options } = ts.parseJsonConfigFileContent(config, { ...ts.sys, readDirectory: () => [] }, root);

// The files of the disk do not change under a test: each is read once.
const read = new Map<string, ts.SourceFile | undefined>();

function program(code: string): ts.Program {
  const host = ts.createCompilerHost(options);
  const fromDisk = host.getSourceFile.bind(host);
  const onDisk = host.fileExists.bind(host);
  host.fileExists = (file) => file === piece || onDisk(file);
  host.getSourceFile = (file, language) => {
    if (file === piece) return ts.createSourceFile(file, code, language);
    if (!read.has(file)) read.set(file, fromDisk(file, language));
    return read.get(file);
  };
  return ts.createProgram([piece], options, host);
}

/** The codes of what the type check refuses in a piece of code. */
export function check(code: string): number[] {
  const checked = program(code);
  return ts.getPreEmitDiagnostics(checked, checked.getSourceFile(piece)).map((refusal) => refusal.code);
}

/** The kinds on the list of asks in `types`. */
export function askKinds(): string[] {
  const checked = program("import type { AskKind } from '@/types'; export type Kinds = AskKind;");
  const checker = checked.getTypeChecker();
  const source = checked.getSourceFile(piece);
  const module = source && checker.getSymbolAtLocation(source);
  const found = module && checker.getExportsOfModule(module).find((symbol) => symbol.name === 'Kinds');
  if (!found) throw new Error('The type check found no list of asks.');
  const kinds = checker.getDeclaredTypeOfSymbol(found);
  return (kinds.isUnion() ? kinds.types : [kinds]).flatMap((one) => (one.isStringLiteral() ? [one.value] : []));
}
