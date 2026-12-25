// @vitest-environment node
// The checks of the rules, each tried against something that breaks
// its rule and something that keeps it.
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import { restrictions } from '../../eslint.config.js';
import { manifestFindings, remoteCode } from './manifest.mjs';
import { all, cleanCapture, importsStayHome, listedDependencies, pinnedWorkflow, pnpmGuards, remSizes } from './rules.mjs';

const refused = (code, allowed = {}) =>
  new Linter().verify(code, [{ languageOptions: { globals: { chrome: 'readonly', browser: 'readonly' } }, rules: restrictions(allowed) }]).length > 0;

describe('the checks of the rules', () => {
  it.each([
    'window.fetch(a);',
    'globalThis.fetch(a);',
    'new window.WebSocket(a);',
    'new Image();',
    'window.localStorage.a = 1;',
    'window.indexedDB.open(a);',
    'window.document.body;',
    'const { storage } = chrome;',
    'const w = window;',
    "chrome['storage'];",
    "window['fetch'](a);",
    'chrome.runtime.connectNative(a);',
    'browser.runtime.sendNativeMessage(a, b);',
  ])('refuses a detour in a feature: %s', (code) => {
    expect(refused(code)).toBe(true);
  });

  it('takes what a module is allowed, and what no rule is about', () => {
    expect(refused('chrome.runtime.connectNative(a);', { print: true })).toBe(false);
    expect(refused('window.fetch(a);', { network: true })).toBe(false);
    expect(refused('window.document.body;', { page: true })).toBe(false);
    expect(refused('chrome.storage.local.get(a);', { storage: true })).toBe(false);
    expect(refused('browser.runtime.getURL(a); window.innerWidth;')).toBe(false);
  });

  it('refuses a size in rem and takes one in px', () => {
    expect(remSizes('src/screen/screen.css', '.a { margin: 1.5rem; }')).toHaveLength(1);
    expect(remSizes('src/screen/screen.css', '.a { margin: 24px; }')).toHaveLength(0);
    expect(remSizes('src/screen/view.tsx', "const theorem = 'x';")).toHaveLength(0);
  });

  it('refuses an import of a file inside another module', () => {
    expect(importsStayHome('src/quiet-chat/view.tsx', "import { x } from '@/page-chat/reader';")).toHaveLength(1);
    expect(importsStayHome('src/quiet-chat/view.tsx', "import { x } from '../page-chat/reader';")).toHaveLength(1);
    expect(importsStayHome('src/quiet-chat/view.tsx', "import { x } from '@/page-chat';\nimport { y } from './lines';")).toHaveLength(0);
  });

  it('refuses a saved copy that holds something real', () => {
    expect(cleanCapture('captures/show.html', '<div><script>x()</script></div>')).toHaveLength(1);
    expect(cleanCapture('captures/show.html', '<img src="https://images.whatnot.com/a.png">')).toHaveLength(1);
    expect(cleanCapture('captures/show.html', '<p>write to someone@mail.com</p>')).toHaveLength(1);
    expect(cleanCapture('captures/show.html', '<a href="https://example.invalid/">Text 1</a><div role="log">Text 2</div>')).toHaveLength(0);
  });

  it.each([
    ['after a word', 'a//real.example/a'],
    ['after a quote', '<img src="//real.example/a">'],
    ['after a space', 'see //real.example/a'],
    ['at the start', '//real.example/a'],
    ['of another scheme', 'wss://real.example/a'],
  ])('refuses a saved copy with an address with no `https:`, %s', (_where, text) => {
    expect(cleanCapture('captures/show.html', text)).toHaveLength(1);
  });

  it('takes the made-up address with no scheme in a saved copy', () => {
    expect(cleanCapture('captures/show.html', '<a href="//example.invalid/">')).toHaveLength(0);
  });

  it('refuses a dependency that is not on the list, or not pinned', () => {
    const list = { preact: 'D7' };
    expect(listedDependencies({ dependencies: { preact: '11.3.0', lodash: '4.17.21' } }, list)).toHaveLength(1);
    expect(listedDependencies({ dependencies: { preact: '^11.3.0' } }, list)).toHaveLength(1);
    expect(listedDependencies({ dependencies: { preact: '11.3.0' } }, list)).toHaveLength(0);
  });

  it("refuses pnpm's guards loosened", () => {
    expect(pnpmGuards('minimumReleaseAge: 1440\ntrustPolicy: no-downgrade\n')).toHaveLength(0);
    expect(pnpmGuards('minimumReleaseAge: 0\ntrustPolicy: no-downgrade\n')).toHaveLength(1);
    expect(pnpmGuards('minimumReleaseAge: 1440\n')).toHaveLength(1);
  });

  it('refuses an action that is not pinned, and a workflow that may write', () => {
    const good = 'permissions:\n  contents: read\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09\n';
    expect(pinnedWorkflow('ci.yml', good)).toHaveLength(0);
    expect(pinnedWorkflow('ci.yml', good.replace(/@[0-9a-f]{40}/, '@v5'))).toHaveLength(1);
    expect(pinnedWorkflow('ci.yml', good.replace('contents: read', 'contents: write')).length).toBeGreaterThan(0);
  });

  it('refuses a manifest that asks for more than whatnot.com', () => {
    const good = { manifest_version: 3, host_permissions: ['https://www.whatnot.com/*'], permissions: ['storage'], content_scripts: [{ matches: ['https://www.whatnot.com/*'] }] };
    expect(manifestFindings(good)).toHaveLength(0);
    expect(manifestFindings({ ...good, host_permissions: ['<all_urls>'] })).toHaveLength(1);
    expect(manifestFindings({ ...good, permissions: ['tabs'] })).toHaveLength(1);
    expect(manifestFindings({ ...good, content_scripts: [{ matches: ['https://www.whatnot.com/*'], world: 'MAIN' }] })).toHaveLength(1);
    expect(manifestFindings({ ...good, externally_connectable: { matches: ['https://www.whatnot.com/*'] } })).toHaveLength(1);
    expect(manifestFindings({ ...good, optional_host_permissions: ['https://api.anthropic.com/*', 'ws://127.0.0.1:4455/*'] })).toHaveLength(0);
  });

  it('refuses a build that fetches or makes code', () => {
    expect(remoteCode('a.js', 'import("https://cdn.example.com/x.js")')).toHaveLength(1);
    expect(remoteCode('a.js', 'const f = new Function("return 1")')).toHaveLength(1);
    expect(remoteCode('a.js', 'const medieval = 1;')).toHaveLength(0);
  });

  it('finds nothing to put right in the project as it is', () => {
    expect(all()).toEqual([]);
  });
});
