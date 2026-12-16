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
| 1 | TODO: what this phase builds | TODO: what can be seen to work |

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
| D6 | It is a Chrome extension that sits on Whatnot's own seller live page: a quiet chat, one-press actions and a programmed chat host, driving the page for the seller. It also uses Whatnot's official Seller API, with the seller's own token, for what that covers (shipping weight, the line-up), and OBS's built-in link for the camera picture and for cards on the video. | See "Why D6" below. | 2026-12-16 |
| D7 | TODO: the stack | TODO: the reason | TODO: the day it was taken |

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
