// The whole project's lint: no module owns it. Each restriction here
// is a rule of docs/RULES.md, and its message says how to put things
// right. A slice never loosens this file: that is the owner's (D19).
import vitest from '@vitest/eslint-plugin';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import noUnsanitized from 'eslint-plugin-no-unsanitized';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

const SOURCE = ['src/**/*.ts', 'src/**/*.tsx'];
const TESTS = ['src/**/*.test.ts', 'src/**/*.test.tsx'];

// Which modules may do what. A module is src/<name>/.
const PAGE = ['src/page-*/**', 'src/screen/**', 'src/shell/**', 'src/entrypoints/**', 'src/lifecycle/**'];
const NETWORK = ['src/seller-api/**', 'src/obs-link/**', 'src/ai-vision/**'];
const STORAGE = ['src/store/**', 'src/secrets/**'];
const SECRETS = ['src/secrets/**', 'src/seller-api/**', 'src/obs-link/**', 'src/ai-vision/**', 'src/settings/**', 'src/entrypoints/**'];
const NO_CHANCE = ['src/page-*/**', 'src/schedules/**'];

const global = (name, message) => ({ name, message });
const syntax = (selector, message) => ({ selector, message });

// The same names reached through the window: `window.fetch`.
const WINDOW = '/^(window|globalThis|self)$/';
const through = (names, message) => syntax(`MemberExpression[object.name=${WINDOW}][property.name=/^(${names.join('|')})$/]`, message);

const PAGE_GLOBALS = [
  global('document', "Whatnot's page is read and acted on only in a page-* module (L1). Ask a page-* module for what you need."),
];
const PAGE_SYNTAX = [
  syntax(
    "CallExpression[callee.property.name=/^(querySelector|querySelectorAll|getElementById|getElementsByClassName|getElementsByTagName|closest|matches)$/]",
    "Whatnot's page is read only in a page-* module (L1). Ask a page-* module for what you need.",
  ),
  through(['document'], "Whatnot's page is read and acted on only in a page-* module (L1). Ask a page-* module for what you need."),
];
const NETWORK_NAMES = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'Image'];
const NETWORK_MESSAGE = 'The network is called only in seller-api, obs-link and ai-vision (D3, D17). Ask one of them, by a message through the router.';
const NETWORK_GLOBALS = NETWORK_NAMES.map((name) => global(name, NETWORK_MESSAGE));
const NETWORK_SYNTAX = [through(NETWORK_NAMES, NETWORK_MESSAGE)];
const STORAGE_NAMES = ['localStorage', 'sessionStorage', 'indexedDB', 'caches'];
const STORAGE_MESSAGE = "Nothing is kept in the page's own storage, which Whatnot's page can read. Keep it through `store`, by message (D13).";
const STORAGE_GLOBALS = STORAGE_NAMES.map((name) => global(name, STORAGE_MESSAGE));
// Refused everywhere: a name taken apart or looked up by a text would
// pass by every rule that goes by names.
const DETOUR_SYNTAX = [
  through(STORAGE_NAMES, STORAGE_MESSAGE),
  syntax(
    'VariableDeclarator[init.name=/^(chrome|browser|window|globalThis|self)$/]',
    'Write it out, as `browser.runtime`, where it is used: the checks of who may use what go by these names.',
  ),
  syntax(
    'MemberExpression[computed=true][object.name=/^(chrome|browser|window|globalThis|self)$/]',
    'Write it out, as `browser.runtime`, not by a text in brackets: the checks of who may use what go by these names.',
  ),
];
const PRINT_SYNTAX = [
  syntax(
    'MemberExpression[property.name=/^(connectNative|sendNativeMessage)$/]',
    'The print program is reached only from `print-link` (D22). Ask it, by a message through the router.',
  ),
];
const STORAGE_SYNTAX = [
  syntax(
    "MemberExpression[object.name=/^(chrome|browser)$/][property.name='storage']",
    "The browser's storage is used only in `store` and `secrets` (D13). Ask `store`, by a message through the router.",
  ),
];
const LISTENER_SYNTAX = [
  syntax(
    "MemberExpression[property.name=/^(onMessage|onMessageExternal|onConnect|onConnectExternal)$/]",
    'A message listener is set only in `router`, which checks the sender and the shape (L23). Give the router a handler.',
  ),
];
const LIFECYCLE_GLOBALS = ['setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback', 'MutationObserver', 'IntersectionObserver', 'ResizeObserver', 'addEventListener'].map(
  (name) => global(name, 'A listener, an observer or a timer is set only through `lifecycle`, which removes it again (L23). Use what `@/lifecycle` exports.'),
);
const LIFECYCLE_SYNTAX = [
  syntax(
    "CallExpression[callee.property.name=/^(addEventListener|setTimeout|setInterval|requestAnimationFrame)$/]",
    'A listener or a timer is set only through `lifecycle`, which removes it again (L23). Use what `@/lifecycle` exports. In a screen, give the element an `on...` attribute.',
  ),
];
const TEXT_SYNTAX = [
  syntax(
    "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    'What a stranger wrote stays text (D15). Put it between the tags as text, never as HTML.',
  ),
  syntax(
    "MemberExpression[object.name=/^(chrome|browser)$/] > Identifier[name='sync']",
    'Nothing is synced to a Google account (D17). Keep it through `store`.',
  ),
  syntax(
    "CallExpression[callee.object.name='navigator'][callee.property.name='sendBeacon']",
    'Nothing phones home (D17).',
  ),
];
const CHANCE = [
  { object: 'Math', property: 'random', message: 'No random number in a page-* module or in schedules: the helper does not disguise itself (D16). Use a fixed gap.' },
];
const SECRETS_IMPORT = {
  group: ['@/secrets', '@/secrets/*'],
  message: "A secret is read only by the background part's own modules and the settings page (D13). Ask the module that owns the service to do the call.",
};
const DEEP_IMPORT = {
  group: ['@/*/*', '@/*/*/**'],
  message: 'A module is imported as `@/<module>`, which is what its index.ts exports. Export what you need there, or ask its design for it.',
};

// ESLint keeps only the last setting of a rule for a file, so each
// group of files gets one whole list: all restrictions, less what
// that group is allowed.
export function restrictions({ page = false, network = false, storage = false, listener = false, lifecycle = false, secrets = false, print = false, chance = true } = {}) {
  return {
    'no-restricted-globals': [
      'error',
      ...(page ? [] : PAGE_GLOBALS),
      ...(network ? [] : NETWORK_GLOBALS),
      ...STORAGE_GLOBALS,
      ...(lifecycle ? [] : LIFECYCLE_GLOBALS),
    ],
    'no-restricted-syntax': [
      'error',
      ...(page ? [] : PAGE_SYNTAX),
      ...(network ? [] : NETWORK_SYNTAX),
      ...(storage ? [] : STORAGE_SYNTAX),
      ...(print ? [] : PRINT_SYNTAX),
      ...DETOUR_SYNTAX,
      ...(listener ? [] : LISTENER_SYNTAX),
      ...(lifecycle ? [] : LIFECYCLE_SYNTAX),
      ...TEXT_SYNTAX,
    ],
    'no-restricted-properties': chance ? ['off'] : ['error', ...CHANCE],
    'no-restricted-imports': ['error', { patterns: [DEEP_IMPORT, ...(secrets ? [] : [SECRETS_IMPORT])] }],
  };
}

export default tseslint.config(
  { ignores: ['node_modules/', '.output/', '.wxt/', 'test-results/', 'playwright-report/', 'captures/', 'fakes/captured/', 'docs/', 'tools/nisse/', '.claude/'] },
  {
    // No check is switched off in a file (D19).
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { 'no-unsanitized': noUnsanitized },
    rules: {
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
      '@typescript-eslint/switch-exhaustiveness-check': ['error', { considerDefaultExhaustiveForUnions: false }],
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-nocheck': true, 'ts-expect-error': true, 'ts-check': false }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      'no-unsanitized/property': 'error',
      'no-unsanitized/method': 'error',
    },
  },
  {
    files: ['src/**/*.tsx'],
    plugins: { 'jsx-a11y': jsxA11y },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { ...jsxA11y.flatConfigs.strict.rules },
  },
  // Who may do what. The most particular group comes last.
  { files: SOURCE, rules: restrictions({ chance: true }) },
  { files: NO_CHANCE, rules: restrictions({ chance: false }) },
  { files: ['src/page-*/**'], rules: restrictions({ page: true, chance: false }) },
  { files: ['src/screen/**', 'src/shell/**'], rules: restrictions({ page: true }) },
  { files: NETWORK, rules: restrictions({ network: true, secrets: true }) },
  { files: ['src/obs-link/**'], rules: restrictions({ network: true, secrets: true, lifecycle: true }) },
  { files: ['src/settings/**'], rules: restrictions({ secrets: true }) },
  { files: ['src/print-link/**'], rules: restrictions({ print: true }) },
  { files: ['src/store/**'], rules: restrictions({ storage: true }) },
  { files: ['src/secrets/**'], rules: restrictions({ storage: true, secrets: true }) },
  { files: ['src/router/**'], rules: restrictions({ listener: true }) },
  { files: ['src/schedules/**'], rules: restrictions({ chance: false }) },
  { files: ['src/lifecycle/**'], rules: restrictions({ page: true, lifecycle: true }) },
  { files: ['src/entrypoints/**'], rules: restrictions({ page: true, secrets: true }) },
  {
    // A unit test fakes time and reaches nothing real (L5, L6).
    files: TESTS,
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/no-disabled-tests': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/expect-expect': 'error',
      'no-restricted-globals': ['error', ...NETWORK_GLOBALS, ...STORAGE_GLOBALS, ...['setTimeout', 'setInterval'].map((name) => global(name, 'A test fakes time: use `vi.useFakeTimers()` and move the clock, never wait.'))],
      'no-restricted-syntax': ['error', ...TEXT_SYNTAX],
      'no-restricted-properties': 'off',
      'no-restricted-imports': ['error', { patterns: [DEEP_IMPORT] }],
    },
  },
  {
    // An end-to-end test waits for what the page shows, never for a
    // fixed time, and is never skipped (D19).
    files: ['e2e/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/no-skipped-test': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-networkidle': 'error',
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/missing-playwright-await': 'error',
      'playwright/expect-expect': 'error',
      'playwright/no-conditional-in-test': 'error',
      'playwright/no-force-option': 'error',
      'no-console': 'off',
    },
  },
  {
    files: ['*.config.ts'],
    rules: { 'no-restricted-globals': 'off', 'no-restricted-syntax': 'off' },
  },
);
