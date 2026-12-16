# What research found

The reasons behind the decisions of [PLAN.md](PLAN.md): what was
weighed, the lessons others learned the hard way, and where each was
read. A decision or a rule points here by a lesson's tag. Whatnot's
own pages and Chrome's could not be opened from the research
sessions, so what is said of them comes from search excerpts or
archived copies; pages on GitHub were read in full.

## Whatnot's rules

- Whatnot's official Seller API covers products, stock, shipping
  weight, show line-ups, orders and after-show figures. It has
  nothing for the live show: no chat, no starting an auction, no
  givvys, no polls. Serving other sellers through it looks
  invite-only.
- Its terms reportedly forbid "any automated use of the App" and
  scraping, and from 2 December 2026 bots that inflate viewers,
  followers or chat activity. Its guidelines want givvys run through
  its own givvy feature, and forbid prizes tied to a purchase.
- Paid tools that script the seller's page work openly (Hot-Label
  Live Controls, LiveStreamPro), and no ban of a seller for one was
  found. That is tolerance, not permission.
- A quiet chat only changes what the seller sees: the least risk. A
  press that the tool carries out is a grey area. Posts and loops
  that run unattended are what the new rule aims at.

## Why this kind

Only a tool on Whatnot's own page reaches the live show. As an
extension it costs about nothing to run and keeps each seller's data
in their own browser (D2, D3), in the page the seller already uses
(D1). The price: it breaks when Whatnot changes its page, and it
sits in the grey area above (D5).

Weighed beside it:

- A web dashboard on the official Seller API alone: safest, but it
  cannot show chat or start an auction. Kept as a part, for weight.
- A desktop app wrapping Whatnot's page: the same exposure, with
  signing fees, antivirus warnings and sign-in trouble on every
  seller's machine.
- A button pad (Stream Deck or a tablet): only a trigger. Keyboard
  shortcuts let any pad press the helper.
- An on-video show through OBS that never touches Whatnot: no risk,
  but it cannot hide joins, start an auction or count votes. Kept as
  a part: cards on the video.
- A careful extension, nothing unattended until Whatnot agrees in
  writing: recommended to the owner, who chose the full one with D5.
- A narrow panel beside Whatnot's page (D6): scrapped by its try.

## Why this stack

WXT is the best-kept toolkit for Chrome extensions (0.21.5, October
2026) with the strongest testing: a Vitest plugin and an in-memory
fake of the browser's own functions. Plasmo has had no release in 19
months; CRXJS or a hand-written manifest would leave the builder to
write the shadow-root mounting, the fake browser and the packaging.
Preact is about 7 kB against React's 115 kB, loaded into Whatnot's
page each time (D1). Chrome is the only browser Whatnot supports for
sellers who stream with OBS. TypeScript stays at 6 because
typescript-eslint does not yet run on 7.

## The lessons

- L1. Whatnot changes its page often, and a tool that reads it
  breaks silently: one such reader needed about 18 fixes in eight
  months. What finds something in Whatnot's page lives in one kind
  of module, anchors on roles, text and structure rather than class
  names, and says loudly when it cannot find what it needs.
- L2. Chrome puts an extension's background part to sleep after 30
  seconds idle, and what it held in memory is lost.
- L3. A double press can start two auctions. An action has a
  cooldown, waits to see that Whatnot did it, and is never retried
  on its own after an unclear answer.
- L4. A fix reaches sellers only after Chrome Web Store review, so a
  break mid-stream cannot be mended at once. Asking for little keeps
  review short, and Whatnot's own page stays usable beneath.
- L5. The live controls show only while a show is live, and a
  builder cannot sign in to Whatnot. Everything is tested against
  saved copies and a fake page; the owner tries each phase on a
  show.
- L6. The Seller API has no sandbox, is in preview and changes with
  little notice. No test calls the real one.
- L7. Buyers' addresses and emails are never stored.
- L8. Recognising an item by camera is sometimes wrong: about 1 in
  25 automatic hits in a tool for card sellers. The seller confirms
  the blurb before viewers see it.
- L9. Social Stream Ninja's Whatnot reader is GPL-3: nothing is
  copied from it.
- L10. Whatnot has no polls and no pinned chat messages of its own:
  a poll is counted from chat, and a blurb is a chat post or a card
  on the video.
- L11. WXT is not yet at 1.0 and its upgrades break things: its
  version is pinned, and an upgrade is a slice of its own.
- L12. The helper's screen is styled in px, never rem: rem follows
  Whatnot's page and leaks through the shadow root.
- L13. Playwright cannot open Chrome's real side panel; tests keep
  shadow roots open and run one worker. An open shadow root hides
  nothing from Whatnot's page: nothing secret is drawn there.
- L14. A schedule is kept in storage as its next time to fire; an
  alarm wakes the background part, which tells the page to act; what
  was missed is reconciled when the page loads. An alarm may be no
  closer than 30 seconds.
- L15. The link to OBS opens from the background part, never from
  the script in Whatnot's page, which Whatnot's own security rules
  and Chrome's local-network prompt would stop. To be checked once
  on real Chrome.
- L16. The AI call sits behind one interface, so that a shared
  service can replace the seller's own key later. A seller without a
  key loses only the parts that need AI.
- L17. The Chrome Web Store wants one single purpose, a privacy
  policy, a plain notice in the product of what data goes where, the
  limited-use statement, no hidden code and no code fetched from
  elsewhere.
- L18. Green checks prove nothing about today's live Whatnot page:
  the helper checks at run time that it can still find what it
  needs.
- L19. Chrome's local storage is open to a page's script by default
  and is not encrypted; Chrome and OWASP both say a secret must
  never reach a page's script.
- L20. A permission added in an update can switch the extension off
  until each seller agrees again.
- L21. Text written by strangers, put into a page as HTML or into an
  AI prompt, is the classic way in: cross-site scripting and prompt
  injection.
- L22. The store: "We don't allow extensions that send messages on
  behalf of the user without giving the user the ability to confirm
  the content and intended recipients."
- L23. A page's script must check who sent a message and what it
  holds, and remove its listeners, observers and timers when
  Whatnot's page moves on or the extension reloads.
- L24. For builders working unattended, the checks are the only
  gate: one that can be switched off in a file is no gate.

## Sources

- Whatnot's Seller API: <https://developers.whatnot.com/>,
  <https://blog.teamwhatnot.com/unitedstates/whatnot-seller-api>,
  <https://github.com/AndysoMeta/whatnot-api-demo>.
- Whatnot's rules: <https://www.whatnot.com/terms>,
  <https://help.whatnot.com/hc/en-us/articles/360061197472-Whatnot-Community-Guidelines>,
  <https://www.valueaddedresource.net/whatnot-us-terms-december-2026/>.
- Whatnot's live tools:
  <https://help.whatnot.com/hc/en-us/articles/9779931101837-Start-an-auction-during-your-show>,
  <https://help.whatnot.com/hc/en-us/articles/11329612850317-Start-a-giveaway-during-your-show>,
  <https://help.whatnot.com/hc/en-us/articles/5497980244749-Using-OBS-with-your-Livestream>.
- Tools of this kind: <https://www.hot-label.com/pricing>,
  <https://livestreampro.ai/extension/automation>,
  <https://github.com/steveseguin/social_stream>,
  <https://github.com/jsoto007/whatnot-ops>,
  <https://github.com/aharon-sudo/whatnot-ai-host>,
  <https://github.com/mAgNiFiCeNtTaCo/Whatnot_Overlays>.
- The stack: <https://github.com/wxt-dev/wxt>,
  <https://github.com/wxt-dev/wxt/blob/main/docs/guide/essentials/content-scripts.md>,
  <https://github.com/microsoft/playwright/blob/main/docs/src/chrome-extensions-js-python.md>,
  <https://github.com/microsoft/playwright/issues/26693>,
  <https://github.com/WICG/local-network-access/issues/41>,
  <https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md>,
  <https://github.com/obsproject/obs-browser/blob/master/README.md>.
- Best practice:
  <https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Browser_Extension_Vulnerabilities_Cheat_Sheet.md>,
  <https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.md>,
  <https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/extensions/mv3/security/index.md>,
  <https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/program-policies/spam-and-abuse/index.md>,
  <https://github.com/pnpm/pnpm.io/blob/main/docs/supply-chain-security.md>,
  <https://github.com/github/docs/blob/main/content/actions/reference/security/secure-use.md>,
  <https://github.com/microsoft/playwright/blob/main/docs/src/best-practices-js.md>.
