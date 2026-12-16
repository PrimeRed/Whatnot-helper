// Builds the extension into .output/chrome-mv3, quietly. Before
// `shell` is built there is nothing to build, and it passes.
import { hasEntrypoints, run } from './lib.mjs';

if (hasEntrypoints()) {
  run('node_modules/.bin/wxt', ['build'], {
    what: 'The build of the extension',
    fix: 'Run `pnpm exec wxt build` to see it alone.',
  });
}
