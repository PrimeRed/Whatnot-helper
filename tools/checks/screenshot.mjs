// Takes a module's pictures: `pnpm -s screenshot <module>`. A module
// with a screen has e2e/<module>/shots.spec.ts, which saves a PNG of
// each of its screens into the folder named by SHOTS_DIR. Without
// that file there is nothing to show yet, and this passes.
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { root, run } from './lib.mjs';

const module = process.argv.at(-1) ?? '';
if (!/^[a-z][a-z0-9-]*$/.test(module)) {
  process.stdout.write('Name the module: `pnpm -s screenshot <module>`.\n');
  process.exit(1);
}
const spec = join('e2e', module, 'shots.spec.ts');
if (existsSync(join(root, spec))) {
  const shots = join(root, 'docs', 'shots', module);
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  run('node', ['tools/checks/build.mjs'], { what: 'The build of the extension' });
  run('node_modules/.bin/playwright', ['test', spec], {
    what: `The pictures of ${module}`,
    env: { SHOTS_DIR: shots },
  });
}
