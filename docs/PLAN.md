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
| 1 | The new screen and the quiet chat: the foundations, the capture of Whatnot's page, the helper's whole screen with the video in the centre, the chat without joins, the questions. | On a fake Whatnot show, the walkthrough opens the helper's screen, sees the chat without "joined" lines, ticks a question off and goes back to Whatnot's own screen; and the owner has tried it on a show. |
| 2 | One-tap runs: the run sheet, "Run next" with the last settings, "Run next 3", the status block. With phase 1 it is the first version. | On a fake Whatnot show, the walkthrough runs the next product with the last settings in one press, and a second press while it runs does nothing; and the owner has tried it on a show. |
| 3 | Weight and shortcuts: Whatnot's official Seller API with the seller's token, the settings, the weight of the next item changed on its own, a keyboard shortcut for every action. | Against a fake Seller API, the walkthrough changes the next item's weight in two presses and runs it with a key. |
| 4 | The host: posting in chat, givvys on a loop, polls counted from chat, a quiz, each behind its warning switch (D5). | On a fake Whatnot show, the walkthrough turns a givvy loop on after its warning, sees it run twice, and runs a poll whose votes are counted from chat. |
| 5 | The watch spotter: the link to OBS, the AI call with the seller's key, the blurb the seller confirms, cards on the video. | Against a fake OBS and a fake AI, the walkthrough presses "Spot watch", confirms the blurb and sees it shown. |
| 6 | For other sellers: the first-run setup, the privacy notice, the Chrome Web Store listing. | The walkthrough takes a new seller from install to a working screen, and the package passes the store's own checks. |

## Decisions

Each project-wide decision lives here once, and other docs point to
it by its tag. A decision that is replaced is marked superseded,
never rewritten.

| # | Decision | Why | Date |
|---|---|---|---|
| D1 | What matters most is that it is fast mid-stream: the fewest taps, and nothing to think about while live. | The owner's answer: the clutter and the many clicks are why they want it. | 2026-12-16 |
| D2 | Running it costs little: a few dollars a month for each seller at most, the AI parts included. | The owner's constraint. | 2026-12-16 |
| D3 | Each seller's data is private: their sales, buyers and chat are seen by that seller only, kept on their own computer where that is possible, and no longer than needed. | The owner's constraint, and other sellers will use it. | 2026-12-16 |
| D4 | AI is used only where nothing programmed can do the job, such as recognising a watch or writing quiz questions. Everything else is plain programmed logic: hiding joins, timers, loops, buttons, counting votes. A module's design says which of its parts use AI, and why. | The owner's word (`docs/sources/ai-note.md`); it also serves D2. | 2026-12-16 |
| D5 | Everything the owner asked for is built, though part of it is a grey area in Whatnot's rules. What Whatnot's official Seller API can do goes through it. The parts that act on their own (the chat host's posts, givvy loops, timed polls) start switched off: a seller turns each on after a plain warning that Whatnot's rules may not allow it. The host is paced so that it never floods chat, real givvys run through Whatnot's own givvy feature, and nothing is built to hide the tool from Whatnot. | The owner first asked to keep within Whatnot's rules, then chose the full extension knowing the clash, and settled it this way: each seller chooses their own risk, informed. Whatnot's terms reportedly ban "automated use" broadly and, from 2 December 2026, bots that inflate chat activity; no ban of a seller for such a tool was found, which is tolerance, not permission. The terms were read as search excerpts only: their exact wording, or a written answer from Whatnot support, is still owed (`docs/QUEUE.md`). | 2026-12-16 |
| D6 | Superseded by D8. It is a Chrome extension that sits on Whatnot's own seller live page: a quiet chat, one-press actions and a programmed chat host, driving the page for the seller. It also uses Whatnot's official Seller API, with the seller's own token, for what that covers (shipping weight, the line-up), and OBS's built-in link for the camera picture and for cards on the video. | See "Why D6" below. Tried on 2026-12-16 as a rough sketch of a narrow panel beside Whatnot's page, which the owner found the wrong shape: "importantly the video feed is 1080p or 720p vertical. remake this and show your estimated button placements." | 2026-12-16 |
| D7 | It is built with WXT (pinned to an exact version, its auto-imports off) as a Manifest V3 extension for Chrome alone; Preact with TSX for the panel, in an open shadow root on Whatnot's page; TypeScript 6 in strict mode; Vitest with jsdom for unit tests against saved copies of Whatnot's page; Playwright with its own headless Chromium for end-to-end tests against a fake Whatnot page, a fake OBS and a fake Seller API; ESLint with typescript-eslint; pnpm; Node 24. | See "Why D7" below. | 2026-12-16 |
| D8 | It is a Chrome extension that replaces Whatnot's cluttered seller screen with a whole screen of its own, laid out for a landscape computer monitor: the vertical video (1080 by 1920 or 720 by 1280) full height in the centre with nothing of the helper's over it, a status block above it, the actions on one side with "Run next" biggest and nearest the video, the quiet chat with its questions on the other, and the host's buttons in a strip. It drives Whatnot's page for the seller, uses Whatnot's official Seller API with the seller's own token for what that covers (shipping weight, the line-up), and OBS's built-in link for the camera picture and for cards on the video. | The trade-off, the lessons and the sources are those of "Why D6", which stand. Weighed beside it, and scrapped by a try: a narrow panel beside Whatnot's page (D6), since the video is vertical and leaves the room of a landscape screen at both sides, and the owner asked for "a new interface", not an addition to the old one. The price: a whole screen leans on more of Whatnot's page than a panel does, so L1 and L4 weigh more (D10). Tried as a rough sketch on 2026-12-16: "Yes, this is it". | 2026-12-16 |
| D9 | The AI parts use each seller's own AI key to begin with, kept in their browser and sent only to the AI provider. | The owner agreed it in the summary. The owner pays nothing for other sellers' use (D2), and no picture passes through anyone else's computer (D3). L16. | 2026-12-16 |
| D10 | Whatnot's own screen stays one press away from the helper's at all times, and ending a show stays on Whatnot's screen. When the helper cannot find what it needs in Whatnot's page, it says so plainly and steps aside. | L1, L4 and L18: a break mid-stream must never leave a seller without controls. The button was in the sketch the owner said yes to. | 2026-12-16 |
| D11 | The helper reads before it acts: the first phase builds the new screen with the quiet chat, which only changes what the seller sees; the second adds the one-tap runs, which press Whatnot's buttons. The two together are the first version. | The owner tries something sooner; the least risky part goes first (D5); and what reads Whatnot's page is proved before anything acts on it (L1, L3). | 2026-12-16 |
| D12 | Whatnot's page is known to the builders only from copies that the owner saves on a real or private show with the helper's own capture button. A copy has every name, message and figure replaced with made-up ones before it leaves the owner's browser, and the owner adds it to the repository. | L5: a builder cannot sign in to Whatnot, and the live controls show only while a show is live. The repository is public, and D3 holds for viewers' names and chat too. | 2026-12-16 |

## Why D6

**The trade-off.** Whatnot's official Seller API has nothing for the
live show: no chat, no starting an auction, no givvys, no polls. A
tool on Whatnot's own page is the only kind that reaches the first
version. It costs about nothing to run and keeps each seller's data
in their own browser (D2, D3), and it is in the page the seller
already uses (D1). The price is that it breaks when Whatnot changes
its page, and that it sits in a grey area of Whatnot's rules (D5).

**The kinds weighed beside it.**

- A web dashboard on the official Seller API alone: the safest for
  the account, but it cannot show chat or start an auction, and
  serving other sellers through it looks invite-only. Kept as a
  part: weight and the line-up go through the API.
- A desktop app wrapping Whatnot's page: the same exposure as an
  extension, with signing fees, antivirus warnings and sign-in
  trouble on every seller's machine.
- A button pad (Stream Deck or a tablet): only a trigger surface.
  Left for later: keyboard shortcuts let any pad press the panel.
- An on-video show through OBS that never touches Whatnot: no risk
  to the account, but it cannot hide joins, start an auction or
  count votes. Kept as a part: cards on the video.
- A careful extension, with nothing unattended until Whatnot agrees
  in writing: recommended to the owner, who chose the full one, with
  D5 as its guard.

**The lessons the project must heed.**

- L1. Whatnot changes its page often, and a tool that reads it
  breaks silently: one such reader needed about 18 fixes in eight
  months. Everything that finds something in Whatnot's page lives
  in one place, anchors on roles, text and structure rather than
  class names, and says loudly when it cannot find what it needs.
- L2. Chrome puts an extension's background part to sleep after 30
  seconds idle, and what it held in memory is lost. A loop or a
  timer never depends on it staying awake.
- L3. A double press can start two auctions. Every action has a
  cooldown, waits to see that Whatnot did it, and is never retried
  on its own after an unclear answer.
- L4. A fix reaches sellers only after Chrome Web Store review, so a
  break mid-stream cannot be mended at once. The extension asks for
  whatnot.com alone, which keeps review short, and when a part
  breaks, Whatnot's own page stays usable beneath it.
- L5. The live controls show only while a show is live, and a
  builder cannot sign in to Whatnot. Everything is tested against
  saved copies of the page and a fake page; the owner tries each
  phase on a real or private show.
- L6. The Seller API has no sandbox, is in preview and changes with
  little notice. No test calls the real API.
- L7. A seller's token and keys stay on their computer. Buyers'
  addresses and emails are never stored.
- L8. Recognising an item by camera is sometimes wrong: about 1 in
  25 automatic hits in a tool for card sellers. The seller sees the
  blurb and confirms it before viewers do.
- L9. Social Stream Ninja's Whatnot reader is GPL-3: nothing is
  copied from it.
- L10. Whatnot has no polls and no pinned chat messages of its own:
  a poll is counted from chat, and a blurb is a chat post or a card
  on the video.

**The sources research read.** Whatnot's own pages could not be
opened from the research session, so what is said of them comes
from search excerpts; GitHub pages were read in full.

- Whatnot's Seller API: <https://developers.whatnot.com/>,
  <https://blog.teamwhatnot.com/unitedstates/whatnot-seller-api>, a
  saved copy of its `openapi.json` at
  <https://github.com/AndysoMeta/whatnot-api-demo>, and the tools of
  Whatnot's own MCP connector.
- Whatnot's rules: <https://www.whatnot.com/terms>,
  <https://help.whatnot.com/hc/en-us/articles/360061197472-Whatnot-Community-Guidelines>,
  <https://www.valueaddedresource.net/whatnot-us-terms-december-2026/>.
- Whatnot's live tools:
  <https://help.whatnot.com/hc/en-us/articles/9779931101837-Start-an-auction-during-your-show>,
  <https://help.whatnot.com/hc/en-us/articles/11329612850317-Start-a-giveaway-during-your-show>,
  <https://help.whatnot.com/hc/en-us/articles/21988369770637-Seller-and-Moderator-Livestream-Commands>,
  <https://help.whatnot.com/hc/en-us/articles/5497980244749-Using-OBS-with-your-Livestream>.
- Tools of this kind: <https://www.hot-label.com/pricing>,
  <https://livestreampro.ai/extension/automation>,
  <https://github.com/steveseguin/social_stream>,
  <https://github.com/jsoto007/whatnot-ops>,
  <https://github.com/aharon-sudo/whatnot-ai-host>,
  <https://github.com/mAgNiFiCeNtTaCo/Whatnot_Overlays>.
- Building extensions:
  <https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle>,
  <https://playwright.dev/docs/chrome-extensions>,
  <https://svyatov.com/blog/keeping-code-alive-on-a-dom-you-dont-own-12-year-chrome-extension-story/>.
- OBS's link:
  <https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md>.

## Why D7

The owner chose it as recommended. WXT is the best-kept toolkit for
Chrome extensions (0.21.5, October 2026) and has the strongest
testing: a Vitest plugin and an in-memory fake of the browser's own
functions. Plasmo has had no release in 19 months; CRXJS and a
hand-written manifest would leave the builder to write the
shadow-root mounting, the fake browser and the packaging itself.
Preact is about 7 kB against React's 115 kB, which matters since it
loads into Whatnot's page each time (D1). Chrome is the only browser
Whatnot supports for sellers who stream with OBS. TypeScript stays
at 6 because typescript-eslint does not yet run on 7.

**What the stack's research adds to the lessons.**

- L11. WXT is not yet at 1.0 and its upgrades break things: its
  version is pinned, and an upgrade is a slice of its own.
- L12. The panel is styled in px, never rem: rem follows Whatnot's
  page and leaks through the shadow root.
- L13. Playwright cannot open Chrome's real side panel, so the main
  panel lives in the page, and tests keep shadow roots open and run
  one worker.
- L14. A schedule is kept in the browser's storage as its next time
  to fire, and an alarm wakes the background part, which tells the
  page to act; what was missed is reconciled when the page loads
  (L2). An alarm may be no closer than 30 seconds.
- L15. The link to OBS opens from the extension's own background
  part or page, never from the script in Whatnot's page, which
  Whatnot's own security rules and Chrome's local-network prompt
  would stop. It is to be checked once on real Chrome.
- L16. The AI call uses the seller's own key, kept in their browser
  and sent only to the AI provider, behind one interface so that a
  shared service can replace it later (D2, D3). A seller without a
  key loses only the parts that need AI (D4).
- L17. The Chrome Web Store wants a privacy policy and a plain
  notice in the product of what data goes where, even for data that
  never leaves the browser.
- L18. Green checks prove nothing about today's live Whatnot page
  (L5): the extension checks at run time that it can still find
  what it needs, and tells the seller plainly when it cannot.

**The sources.** <https://github.com/wxt-dev/wxt>,
<https://github.com/wxt-dev/wxt/blob/main/docs/guide/essentials/unit-testing.md>,
<https://github.com/crxjs/chrome-extension-tools/discussions/974>,
<https://github.com/PlasmoHQ/plasmo>,
<https://github.com/microsoft/playwright/blob/main/docs/src/chrome-extensions-js-python.md>,
<https://github.com/microsoft/playwright/issues/26693>,
<https://github.com/WICG/local-network-access/issues/41>,
<https://github.com/chromium/chromium/blob/main/extensions/browser/api/alarms/alarms_api_constants.h>,
<https://github.com/obsproject/obs-browser/blob/master/README.md>,
<https://github.com/nanobrowser/nanobrowser>, and the npm registry
for versions and dates.
