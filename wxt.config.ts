import { defineConfig } from 'wxt';

// The whole project's build file: no module owns it.
// The manifest asks for whatnot.com alone (D14); `pnpm -s manifest`
// refuses a build that asks for more.
export default defineConfig({
  srcDir: 'src',
  entrypointsDir: 'entrypoints',
  imports: false,
  manifestVersion: 3,
  browser: 'chrome',
  // Preact's JSX needs no plugin: Vite reads `jsx` and
  // `jsxImportSource` from tsconfig.json.
  manifest: {
    name: 'Whatnot-helper',
    host_permissions: ['https://www.whatnot.com/*'],
  },
});
