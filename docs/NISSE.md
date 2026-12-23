---
name: "Puck"
setup: "pnpm -s install --frozen-lockfile && pnpm -s tools"
quick_check: "pnpm -s quick"
full_check: "pnpm -s full"
screenshot: "pnpm -s screenshot"
sensitive: ["src/secrets/**", "src/store/**", "src/log-store/**", "src/buyers/**", "src/print-link/**", "native/**", "src/router/**", "src/settings/**", "src/seller-api/**", "src/ai-vision/**", "src/obs-link/**", "src/page-capture/**", "src/action-guard/**", "src/risk-switches/**", "src/entrypoints/**", "captures/**", ".github/**", "tools/checks/**", "eslint.config.js", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "tsconfig.json", "vitest.config.ts", "playwright.config.ts", "wxt.config.ts"]
extra_sections: ["Data and state", "Presentation"]
limits: {module: 32 KB, must-read: 48 KB, docs/PLAN.md: 20 KB}
---

# The nisse's settings

What stays the same from run to run. This file is the owner's: it
changes only with the owner present. What one run may do is in that
run's issue, not here.

- `screenshot`: the one command that takes the screenshots, where
  the project has something to look at. Empty where it has not.
- `sensitive`: the paths where a change is worth showing a coder,
  such as sign-in, payments, stored data and deletion.
- `extra_sections`: the extra sections this project's module docs use.
- `limits`: the size caps that the owner raised, on 23 December 2026:
  a module doc to 32 KB, and with it what a helper must read; and the
  plan to 20 KB.

## Publishing

None.

## Risky changes

Nobody yet.
