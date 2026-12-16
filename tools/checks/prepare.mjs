// After an install: lets WXT write its types, once there is an entry
// point for it to read. Before `shell` is built there is none, and
// WXT would stop with an error.
import { hasEntrypoints, run } from './lib.mjs';

if (hasEntrypoints()) {
  run('node_modules/.bin/wxt', ['prepare'], { what: 'wxt prepare' });
}
