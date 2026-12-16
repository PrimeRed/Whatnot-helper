// The dependency scan: pnpm's own audit over the lock file.
import { run } from './lib.mjs';

run('pnpm', ['audit'], {
  what: 'The scan for dependencies with known flaws',
  fix: 'Move the dependency to a version without the flaw, as a slice of its own. Where none exists, ask the owner.',
});
