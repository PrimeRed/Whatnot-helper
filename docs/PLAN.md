# The plan

Whatnot-helper is a cleaner control panel for live Whatnot streams:
one-tap actions, a quiet chat, and a helper that runs the routine
stuff. It is for the owner first, a watch seller who streams from a
computer with OBS, and is built so that other Whatnot sellers can
use it too. The first version is done when a seller can run a real
show with the chat free of "joined" lines and questions easy to
find, and can run the next product with their last settings in one
tap.

## Phases

A phase ends when its line is met. The last module of each phase is
its walkthrough: one test that uses the product as a person would.

| Phase | What | Ends when |
|---|---|---|
| 1 | The foundations and the capture: the shared types, the extension itself, the fake Whatnot page for tests, and the button that saves a copy of Whatnot's page (D12). | The walkthrough loads the extension on the fake page and saves a copy that holds no name and no message; and the owner has saved one on a private show, then one on a real show, and added both to `captures/`. |
| 2 | The new screen and the quiet chat: the whole screen with the video in the centre, the chat without joins, the questions. | On a fake show, the walkthrough opens the helper's screen, sees the chat without "joined" lines, ticks a question off and goes back to Whatnot's own screen; and the owner has tried it on a show. |
| 3 | One-tap runs: the run sheet, "Run next" with the last settings, "Run next 3", the status block, "Stop everything". With phases 1 and 2 it is the first version. | On a fake show, the walkthrough runs the next product with the last settings in one press, and a second press while it runs does nothing; and the owner has tried it on a show. |
| 4 | Weight and shortcuts: the settings page, Whatnot's official Seller API with the seller's token, the next item's weight changed on its own, a key for every action. | Against a fake Seller API, the walkthrough changes the next item's weight in two presses and runs it with a key. |
| 5 | The host: posts in chat, givvys on a loop, polls counted from chat, a quiz, each behind its warning switch (D5). | On a fake show, the walkthrough turns a givvy loop on after its warning, sees it run twice, runs a poll counted from chat, and stops it all with one press. |
| 6 | OBS and the watch spotter: the link to OBS, a small panel of OBS controls the seller sets up, the AI call with the seller's key, the blurb the seller confirms, cards on the video. | Against a fake OBS and a fake AI, the walkthrough presses "Spot watch", confirms the blurb and sees it shown, and presses a button of the OBS panel. |
| 7 | For other sellers: the first-run setup, the privacy notice, the Chrome Web Store listing. | The walkthrough takes a new seller from install to a working screen, and the package passes the store's own checks. |

## Decisions

Each project-wide decision lives here once, and other docs point to
it by its tag. A decision that is replaced is marked superseded,
never rewritten. What research found, the lessons L1 to L24 and
their sources, is in [LESSONS.md](LESSONS.md).

| # | Decision | Why | Date |
|---|---|---|---|
| D1 | What matters most is that it is fast mid-stream: the fewest presses, and nothing to think about while live. | The owner's answer: the clutter and the many clicks are why they want it. | 2026-12-16 |
| D2 | Running it costs little: a few dollars a month for each seller at most, the AI parts included. | The owner's constraint. | 2026-12-16 |
| D3 | Each seller's data is private: their sales, buyers and chat, viewers' names among it, are seen by that seller only, kept on their own computer, and no longer than needed. | The owner's constraint, and other sellers will use it. | 2026-12-16 |
| D4 | AI is used only where nothing programmed can do the job, such as recognising a watch. Hiding joins, timers, loops, buttons and counting votes are plain programmed logic. A module's design says which of its parts use AI, and why. | The owner's word (`docs/sources/ai-note.md`); it also serves D2. | 2026-12-16 |
| D5 | Everything the owner asked for is built, though part of it is a grey area in Whatnot's rules. What Whatnot's official Seller API can do goes through it. The parts that act on their own (the host's posts, givvy loops, timed polls) start switched off: a seller turns each on after a plain warning that Whatnot's rules may not allow it. Real givvys run through Whatnot's own givvy feature. | The owner asked to keep within Whatnot's rules, then chose the full extension knowing the clash, and settled it so: each seller chooses their own risk, informed. The terms were read as excerpts only (`docs/QUEUE.md`). See "Whatnot's rules" in LESSONS.md. | 2026-12-16 |
| D6 | Superseded by D8. It is a Chrome extension shown as a narrow panel beside Whatnot's own seller page. | Tried as a rough sketch on 2026-12-16 and found the wrong shape: "importantly the video feed is 1080p or 720p vertical. remake this and show your estimated button placements." | 2026-12-16 |
| D7 | It is built with WXT (pinned exactly, auto-imports off) as a Manifest V3 extension for Chrome alone; Preact with TSX in an open shadow root; TypeScript 6, strict; Vitest with jsdom; Playwright with its own headless Chromium against a fake Whatnot page, a fake OBS and a fake Seller API; ESLint with typescript-eslint; pnpm; Node 22, which the builders' sessions hold. | The owner chose it as recommended. See "Why this stack" in LESSONS.md. | 2026-12-16 |
| D8 | It is a Chrome extension that replaces Whatnot's cluttered seller screen with a whole screen of its own, for a landscape computer monitor: the vertical video (1080 by 1920 or 720 by 1280) full height in the centre with nothing of the helper's over it, a status block above it, the actions on one side with "Run next" biggest and nearest the video, the quiet chat with its questions on the other, the host's buttons in a strip. It drives Whatnot's page for the seller, uses the official Seller API for what that covers, and OBS's built-in link for the camera picture and cards on the video. | See "Why this kind" in LESSONS.md: only a tool on Whatnot's own page reaches the live show. The panel of D6 was scrapped by its try. Tried as a rough sketch on 2026-12-16: "Yes, this is it". | 2026-12-16 |
| D9 | The AI parts use each seller's own AI key to begin with, sent only to the AI provider. | Agreed in the summary. The owner pays nothing for other sellers' use (D2), and no picture passes through anyone else's computer (D3). L16. | 2026-12-16 |
| D10 | Whatnot's own screen stays one press away at all times, and ending a show stays on Whatnot's screen. When the helper cannot find what it needs in Whatnot's page, it says so plainly and steps aside. | L1, L4, L18: a break mid-stream must never leave a seller without controls. | 2026-12-16 |
| D11 | The helper reads before it acts: after the foundations, the new screen with the quiet chat, which only changes what the seller sees; then the one-tap runs, which press Whatnot's buttons. | The owner tries something sooner; the least risky part goes first (D5); what reads the page is proved before anything acts on it. | 2026-12-16 |
| D12 | Whatnot's page is known to the builders only from copies the owner saves on a show with the helper's capture button. A copy keeps the page's structure alone: every text is replaced, and scripts, addresses, pictures and ids are dropped, before it leaves the owner's browser. The owner adds it to the repository's `captures/` folder, which is the owner's and no module's. | L5: a builder cannot sign in to Whatnot. The repository is public, and D3 holds for viewers too. | 2026-12-16 |
| D13 | A secret (the Seller API token, the AI key, OBS's password) is read only by the background part, typed only into the extension's own settings page, and never appears in the helper's screen, a message, an error or an address. All stored data sits behind the background part, closed to the script in Whatnot's page. | L19: Chrome's storage is open to a page's script unless closed, and a page's script is the part an attacker reaches first. | 2026-12-16 |
| D14 | At install it asks for whatnot.com alone. The AI provider's address and the local link to OBS are asked for when a seller switches those parts on. | L4, L20: least access; a new demand in an update can switch an extension off for everyone. | 2026-12-16 |
| D15 | What strangers write stays text: chat and anything read from Whatnot's page is shown as plain text and never enters an AI prompt. What an AI answers is plain text too, and nothing is posted or done with it until the seller confirms. The host posts only words the seller approved beforehand. | L21, L22: chat is written by strangers; the Chrome Web Store forbids sending messages the user could not confirm. | 2026-12-16 |
| D16 | It acts safely: one action at a time, its result confirmed on the page, a fixed least gap between posts, an always-visible "Stop everything" that holds after a reload, a halt when a page reader fails, and only on a real press. It never disguises itself: no random human-like delays. | L3, L23, D5. | 2026-12-16 |
| D17 | Nothing phones home: no telemetry, no analytics, no error-reporting service, no logging in the shipped code, nothing synced to a Google account, and chat is never saved. | D3; the store's limited-use rule (L17). | 2026-12-16 |
| D18 | The screen works by keyboard alone, with focus that shows, real buttons, labels and readable contrast. | D1: a seller with a watch in one hand; Chrome's own guidance. L24. | 2026-12-16 |
| D19 | The gate guards itself: no check is switched off in a file, no test is skipped, and the settings of CI, lint and tests are sensitive paths. Dependencies are few, each on a list tied to a decision, installed from a frozen lock file, none younger than a day; CI's actions are pinned to exact commits. | Unattended builders must not be able to pass by weakening the checks; a poisoned dependency is the commonest attack on such a tool. L24. | 2026-12-16 |
