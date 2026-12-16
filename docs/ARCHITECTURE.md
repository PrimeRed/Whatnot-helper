# Architecture

## Components

The usual parts of a Chrome extension on another site's page (D8),
from which the parts below begin: a script in the page, a screen of
its own, a background part that Chrome may put to sleep (L2),
storage in the seller's own browser, and the links out. The owner
tried a rough sketch of the whole screen and found it right (D8).

```
Whatnot's seller live page, a Chrome tab
│
├─ the page's script (runs while the tab is open)
│    page-*     the only parts that read Whatnot's page or act on it
│    screen     the helper's whole screen, in an open shadow root
│    features   quiet-chat, questions, run-sheet, status-block, ...
│    store      settings and state, in the seller's own browser
│        │
│        │  typed messages (types)
│        ▼
└─ the background part (may sleep; holds nothing in memory)
     schedules   alarms that wake it
     seller-api  HTTPS to Whatnot's official Seller API
     obs-link    a local socket to OBS on the same computer
     ai-vision   HTTPS to the AI provider, with the seller's key
```

| Part | Its job | Data reaches it |
|---|---|---|
| `page-*` | Each reads one thing in Whatnot's page, or does one thing there: the chat, the video, the auction, a post, a givvy. Each says when it cannot find what it needs (L1, L18). | from Whatnot's page; from a feature, as a typed request |
| `screen` | Lays out the whole screen (D8) and keeps Whatnot's own one press away (D10). | from the features, which fill its places |
| Features | Each is one thing the seller sees or presses. A feature never touches Whatnot's page: it asks a `page-*` part. | from `page-*` parts as events; from `store` |
| `store` | Keeps settings, the last-used auction settings and what must outlive a reload, in the seller's browser only (D3). | from features and the background part |
| Background part | Wakes on an alarm, a shortcut or a message; makes every call that leaves the browser (L15). | typed messages from the page's script |
| `seller-api`, `obs-link`, `ai-vision` | The three links out, each alone in knowing its far side. | requests from features, by way of the background part |

Nothing of the seller's leaves their computer but to Whatnot, to
their own OBS and, for the parts that need AI, to the AI provider
with their own key (D3, D9).

## The contract every module meets

- **Where it lives.** Its code and its unit tests are in
  `src/<module>/`, a test beside what it tests as `*.test.ts` or
  `*.test.tsx`. Its end-to-end tests, where it has some, are in
  `e2e/<module>/`. A walkthrough has only `e2e/<module>/`. The fake
  Whatnot page and the saved copies it is made from are in `fakes/`.
- **Its face.** What others may use of it is what
  `src/<module>/index.ts` exports. Another module imports it as
  `@/<module>`, never a file inside it.
- **Its done-check** is its own tests run alone:
  `pnpm -s unit src/<module>/`, or for a module proved end to end,
  a walkthrough among them, `pnpm -s e2e e2e/<module>/`.
- **How it reports a failure.** What can fail returns a result that
  is either the answer or a reason, as `types` defines it, and never
  throws into Whatnot's page. A failure the seller must know of
  reaches the screen's notice in plain words, and Whatnot's own
  screen stays one press away (D10). Nothing is retried on its own
  after an unclear answer (L3).
- **What it may use.** Whatnot's page, only from a `page-*` module.
  The network, only from `seller-api`, `obs-link` and `ai-vision`.
  The browser's storage, only from `store`. AI, only by way of
  `ai-vision`, and only where its design says nothing programmed
  can do the job (D4). No test reaches the real Whatnot, the real
  Seller API, a real OBS or a real AI (L5, L6). A new dependency
  needs a decision in `docs/PLAN.md`.

## What the build refuses

Each line is a check that the full check runs. Its failure names
the file, the rule and the fix.

- The docs out of format, a slot left open, a link that leads
  nowhere: `tools/nisse/nisse check`.
- TypeScript that does not pass in strict mode; a lint error, a
  promise left unhandled among them.
- A read of Whatnot's page, or an act on it, outside a `page-*`
  module (L1).
- A call to the network outside `seller-api`, `obs-link` and
  `ai-vision` (D3, L15).
- A use of the browser's storage outside `store` (D3).
- An import of a file inside another module, past its `index.ts`.
- A repeating timer outside `screen`, where it may only draw a
  countdown (L2, L14).
- A size in `rem` in the helper's styles (L12).
- A key, a token or a password in the files or the history.
- A dependency with a known flaw.
