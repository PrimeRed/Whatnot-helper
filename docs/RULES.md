# Rules

Each rule names the check that enforces it, or says "prose only". A
rule with a check need not be remembered: the check's message says
how to put things right.

| Rule | Enforced by |
|---|---|
| The docs keep their format: front matter, sections, states, sizes, links and the generated index | `tools/nisse/nisse check` |
| One home per fact. A decision lives in one table, and other docs point to it | prose only |
| A module doc says what and why, never how to build it | prose only |
| No logs. A fact that changes is edited where it lives | prose only |
| The slice that builds a module, its last build slice, rewrites the module's doc to say what is true now: it folds every Built entry, the design's among them, into the section it settles, and leaves under Built one short paragraph with the date and any `affects:` line | prose only |
| TypeScript passes in strict mode | `pnpm -s typecheck` |
| No lint warning, no unhandled promise, no empty `catch`, no check switched off in a file, no `@ts-ignore` (D19) | `pnpm -s lint` |
| No skipped or `only` test, and no wait for a fixed time in a test (D19) | `pnpm -s lint` |
| Whatnot's page is read or acted on only in a `page-*` module (L1) | `pnpm -s lint` |
| The network is called only in `seller-api`, `obs-link` and `ai-vision`, and no beacon is sent (D3, D17) | `pnpm -s lint` |
| The browser's storage is used only in `store` and `secrets`, and in `log-store` for the show log (D20), never synced; `secrets` is imported only by the background part's modules and the settings page (D13, D17) | `pnpm -s lint` |
| The print program is reached only from `print-link` (D22) | `pnpm -s lint` |
| The page's script imports of a background module only what asks it by message. What opens storage or a link out is imported by the background part alone (D13) | prose only |
| A message listener is set only in `router` (L23) | `pnpm -s lint` |
| A listener, an observer or a timer is set only through `lifecycle` (L23) | `pnpm -s lint` |
| No text is put into the page as HTML; no `eval` or its kin; no `javascript:` address (D15) | `pnpm -s lint` |
| No `console` call in the shipped code (D17) | `pnpm -s lint` |
| No random number in a `page-*` module or in `schedules` (D16) | `pnpm -s lint` |
| A module is imported as `@/<module>`, never by a file inside it | `pnpm -s lint` and `pnpm -s rules` |
| A control can be reached by keyboard and has a label (D18) | `pnpm -s lint` |
| No size in `rem` in the helper's styles (L12) | `pnpm -s rules` |
| A saved copy of Whatnot's page holds no script, no address outside the made-up one, nothing that looks like an email or a token (D12) | `pnpm -s rules` |
| Every dependency is on the list in `tools/checks/dependencies.json` with its decision; pnpm's guards stay on; CI's actions are pinned to exact commits and may only read (D19) | `pnpm -s rules` |
| The built manifest asks for no more than D14 allows, runs nothing in Whatnot's own world, and the build fetches no code from elsewhere (L17, L20) | `pnpm -s manifest` |
| No key, token or password in the files or the history | `pnpm -s secrets` |
| No dependency with a known flaw | `pnpm -s audit-deps` |
| A secret appears in no message, error or address (D13) | prose only |
| Nothing from chat or Whatnot's page enters an AI prompt, and nothing an AI answers is posted or done before the seller confirms (D15) | prose only |
| The host posts only words the seller approved beforehand (D15) | prose only |
| An action runs one at a time, is confirmed on the page, and is never retried on its own (D16, L3) | prose only |
| Nothing is built to hide the helper from Whatnot (D5, D16) | prose only |
| No code is copied from a project whose licence would bind this one, Social Stream Ninja's among them (L9) | prose only |
| A test fakes time and reaches nothing real (L5, L6) | prose only |
| The settings of CI, lint and tests change only with a coder's look (D19) | prose only |
