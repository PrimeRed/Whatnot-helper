# Architecture

## Components

The usual parts of a Chrome extension on another site's page (D8): a
script in the page, a screen of its own, a background part that
Chrome may put to sleep (L2), storage in the seller's own browser,
and the links out. The owner tried a rough sketch of the whole
screen and found it right (D8).

```
Whatnot's seller live page, a Chrome tab
│
├─ the page's script (untrusted ground: Whatnot's page can see it)
│    page-*      the only parts that read Whatnot's page or act on it
│    lifecycle   the one place a listener, observer or timer is set
│    screen      the helper's whole screen, in an open shadow root
│    features    quiet-chat, questions, run-sheet, show-log, ...
│        │
│        │  typed messages (types), checked at the door (router)
│        ▼
├─ the background part (may sleep; holds nothing in memory)
│    router      checks who sent a message, and its shape
│    store       settings and state, closed to the page's script
│    secrets     the token, the AI key, OBS's password
│    log-store   what holds viewers' names: the show logs, the buyers
│    schedules   alarms that wake it
│    seller-api  HTTPS to Whatnot's official Seller API
│    obs-link    a local socket to OBS on the same computer
│    print-link  to print-helper, a small program of ours that prints
│    ai-vision   HTTPS to the AI provider, with the seller's key
│
└─ the extension's own pages: settings, where secrets go in, and
   later the playback of a past show
```

| Part | Its job | Data reaches it |
|---|---|---|
| `page-*` | Each reads one thing in Whatnot's page, or does one thing there: the chat, the video, the auction, a post, a givvy. Each says when it cannot find what it needs (L1, L18). | from Whatnot's page; from a feature, as a typed request |
| `lifecycle` | Sets every listener, observer and timer of the page's script, and removes them all when Whatnot's page moves on or the extension reloads (L23). | from any part of the page's script |
| `screen` | Lays out the whole screen (D8), keeps Whatnot's own one press away (D10), and shows "Stop everything" (D16). | from the features, which fill its places |
| Features | Each is one thing the seller sees or presses. A feature never touches Whatnot's page: it asks a `page-*` part. | from `page-*` parts as events; from `store`, by message |
| `router` | The one door of the background part: it checks the sender and the shape of each message, and refuses the rest (L23). | typed messages from the page's script |
| `store`, `secrets` | Keep what must outlive a reload, in the seller's browser only (D3). A secret never leaves the background part (D13). | from the router; from the settings page |
| `log-store` | Keeps all that holds viewers' names, in the seller's browser only: each show's log (D20) and its buyers (D22). | from `show-log` and `buyers`; read by `playback` |
| `schedules` | Keeps each timed job as its next time to fire, and wakes on an alarm (L14). | from features, by message |
| `seller-api`, `obs-link`, `ai-vision` | The three links out, each alone in knowing its far side (L15, L16). | requests from features, by way of the router |
| `print-helper` | The one part outside Chrome: a small program the seller installs, which prints a picture on a printer that Windows knows (D22). Only `print-link` talks to it. | pictures, from `print-link` |

Nothing of the seller's leaves their computer but to Whatnot, to
their own OBS and, for the parts that need AI, to the AI provider
with their own key (D3, D9, D17).

## The contract every module meets

- **Where it lives.** Its code and its unit tests are in
  `src/<module>/`, a test beside what it tests as `*.test.ts` or
  `*.test.tsx`. Its end-to-end tests, where it has some, are in
  `e2e/<module>/`, as `*.spec.ts`. A module with a screen also has
  `e2e/<module>/shots.spec.ts`, which saves a picture of each of
  its screens into the folder that `SHOTS_DIR` names. A walkthrough
  has only `e2e/<module>/`. The print helper is in `native/`. `shell`
  alone also owns `src/entrypoints/`, where WXT looks. The fake
  Whatnot page is in `fakes/`. The copies of Whatnot's page that
  the owner saved are in `captures/`: they are the owner's, no
  module owns them, and no slice changes them (D12).
- **Its face.** What others may use of it is what
  `src/<module>/index.ts` exports. Another module imports it as
  `@/<module>`, never a file inside it.
- **Its done-check** is its own tests run alone:
  `pnpm -s unit src/<module>/`, or for a module proved end to end,
  a walkthrough among them, `pnpm -s e2e e2e/<module>/`.
- **How it reports a failure.** What can fail returns a result that
  is either the answer or a reason, as `types` defines it. It never
  throws into Whatnot's page, and never swallows an error. A failure
  the seller must know of reaches the screen's notice in plain
  words, with no secret in it (D13), and Whatnot's own screen stays
  one press away (D10). Nothing is retried on its own after an
  unclear answer (L3).
- **What it may use.** Whatnot's page, only from a `page-*` module.
  The network, only from `seller-api`, `obs-link` and `ai-vision`.
  The browser's storage, only from `store`, `secrets` and, for the
  show log, `log-store` (D20). A
  listener, an observer or a timer, only through `lifecycle`. AI,
  only by way of `ai-vision`, and only where its design says
  nothing programmed can do the job (D4). A new dependency needs a
  decision in `docs/PLAN.md` (D19).
- **How it is tested.** Time is faked, never waited for. No test
  reaches the real Whatnot, the real Seller API, a real OBS or a
  real AI (L5, L6). A test that passes only on a second try has
  failed.
- **How it treats text.** What a stranger wrote is shown as plain
  text and goes nowhere else (D15).

## What the build refuses

Each line is a check that the full check runs. Its failure names
the file, the rule and the fix. `docs/RULES.md` names the check
that holds each.

- The docs out of format, a slot left open, a link that leads
  nowhere.
- TypeScript that does not pass in strict mode; any lint warning; a
  promise left unhandled; an empty `catch`.
- A check switched off in a file, a `@ts-ignore`, a skipped or
  `only` test, a wait for a fixed time in a test (D19).
- A read of Whatnot's page, or an act on it, outside a `page-*`
  module (L1).
- A call to the network outside `seller-api`, `obs-link` and
  `ai-vision`; a beacon anywhere (D3, D17).
- A use of the browser's storage outside `store`, `secrets` and
  `log-store`;
  synced storage anywhere; `secrets` imported by a part of the
  page's script (D13, D17).
- A message listener outside `router` (L23).
- A listener, an observer or a timer set outside `lifecycle` (L23).
- Text put into the page as HTML; `eval` or its kin; a
  `javascript:` address (D15).
- A `console` call in the shipped code (D17).
- A random number in a `page-*` module or in `schedules` (D16).
- An import of a file inside another module, past its `index.ts`.
- A size in `rem` in the helper's styles (L12).
- A control that a keyboard cannot reach, or that has no label
  (D18).
- A built extension whose manifest asks for more than D14 allows,
  runs a script in Whatnot's own world, or fetches code from
  elsewhere (L17, L20).
- A saved copy of Whatnot's page that holds a script, an address
  outside the made-up one, or what looks like an email or a token
  (D12).
- A dependency that is not on the list, a lock file out of step, a
  release younger than a day, a CI action not pinned to an exact
  commit (D19).
- A key, a token or a password in the files or the history.
- A dependency with a known flaw.
