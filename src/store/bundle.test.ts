// @vitest-environment node
// Line 8 of docs/modules/store.md: the page's script gets the asks and
// not the code that opens the storage, on the project's own list.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { describe, expect, it } from 'vitest';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');
const PIECE = 'virtual:piece';

/** What Vite makes, in memory, of a piece of code that uses these names of the face. */
async function bundled(...names: string[]): Promise<string> {
  const used = names.join(', ');
  const made = await build({
    configFile: false,
    logLevel: 'silent',
    resolve: { alias: { '@': src } },
    plugins: [{
      name: 'piece',
      resolveId: (id) => (id === PIECE ? id : null),
      load: (id) => (id === PIECE ? `import { ${used} } from '@/store';\nglobalThis.used = [${used}];` : null),
    }],
    build: { write: false, rolldownOptions: { input: PIECE } },
  });
  if (!('output' in made)) throw new Error('Vite gave no single bundle.');
  return made.output.map((one) => (one.type === 'chunk' ? one.code : '')).join('\n');
}

const OPENS = 'chrome.storage';

describe("8. the page's script gets the asks and not the code that opens the storage", () => {
  it.each([
    ['askRead', ['askRead'], ['store.read']],
    ['askSave', ['askSave'], ['store.save']],
    ['both asks', ['askRead', 'askSave'], ['store.read', 'store.save']],
  ])('holds the kind and no storage with %s', async (_what, names, kinds) => {
    const code = await bundled(...names);
    for (const kind of kinds) expect(code).toContain(kind);
    expect(code).not.toContain(OPENS);
  });

  it.each(['shut', 'read', 'save', 'entries'])('names the storage with %s', async (name) => {
    expect(await bundled(name)).toContain(OPENS);
  });
});
