// The secret scan: keys, tokens and passwords, in the history and in
// the files as they are now. Gitleaks, pinned by the setup.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, run, toolsDir } from './lib.mjs';

const pointer = join(toolsDir, 'gitleaks-path');
if (!existsSync(pointer)) {
  process.stdout.write('The secret scan has no gitleaks. Run the setup: `pnpm -s tools`.\n');
  process.exit(1);
}
const gitleaks = readFileSync(pointer, 'utf8').trim();
const common = ['--no-banner', '--no-color', '--redact', '--verbose', '--log-level', 'error', '--config', join(root, '.gitleaks.toml')];
const fix =
  'A real key is revoked where it was made, since it is in the history already. A made-up sample is listed in .gitleaks.toml with the reason.';
run(gitleaks, ['git', ...common, root], { what: 'The secret scan of the history', fix });
run(gitleaks, ['dir', ...common, root], { what: 'The secret scan of the files', fix });
