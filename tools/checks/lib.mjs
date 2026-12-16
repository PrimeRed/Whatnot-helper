// What the checks share: where the project is, and how to run a tool
// quietly, printing what it said only when it fails.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const toolsDir = join(root, 'node_modules', '.cache', 'whatnot-helper');

/** True once `shell` has written an entry point for WXT to build. */
export function hasEntrypoints() {
  const folder = join(root, 'src', 'entrypoints');
  return existsSync(folder) && readdirSync(folder).length > 0;
}

/** Runs a tool. Quiet when it passes; prints all it said when it fails. */
export function run(command, args, { what, fix, env } = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', CI: process.env.CI ?? '1', ...env },
  });
  if (result.error || result.status !== 0) {
    const said = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
    const why = result.error ? String(result.error.message) : said;
    process.stdout.write(`${what ?? command} failed.\n${why}\n${fix ? `${fix}\n` : ''}`);
    process.exit(1);
  }
  return result.stdout;
}

/** Prints each finding and exits 1, or exits 0 in silence. */
export function report(name, findings) {
  if (findings.length === 0) return;
  const lines = findings.map(
    (finding) => `${finding.file}: ${finding.rule}\n  Fix: ${finding.fix}`,
  );
  process.stdout.write(`${lines.join('\n')}\n${name}: ${findings.length} to put right.\n`);
  process.exit(1);
}
