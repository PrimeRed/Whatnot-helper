# Queue

New ideas, discoveries outside the task in hand, and open defects:
one line each. A line leaves when it is routed into a module doc, a
decision or a fix. Only open lines stay.

## Ideas and discoveries

- Whatnot's terms were read as search excerpts only: read their exact wording on automated use, or get a written answer from Whatnot support, before the parts that act on their own are built (D5).
- Ideas offered to the owner in the first brainstorm, when they asked "tell me what else i can/should do" (`docs/sources/idea.md`), not yet chosen: a watch cheat card (reference, movement, cost and floor price after fees), saved replies, a regulars spotter, a pace meter, an after-show summary.
- The owner asked that the architecture's rules follow best practice (`docs/sources/architecture-note.md`): a first review became D13 to D19. Have them reviewed again once the first phase is designed.
- "maybe other games" besides the quiz (`docs/sources/idea.md`): which games is the owner's to say, when `quiz` is designed.
- L15 is unproved: that the background part reaches OBS on real Chrome without a prompt. Try it once before `obs-link` is designed.
- Which AI model recognises watches well enough is untested (D2, D9): try a few on the owner's own watches before `ai-vision` is designed.
- A result that is called for and thrown away unread passes every check: the type check cannot see it, and lint refuses only an unhandled promise (`docs/modules/types.md`, Behaviour). A lint rule could refuse it; the lint's settings are a coder's (D19).
- `secrets` will build on `types`, which gives the sealed `Secret` that no message, reason or event can hold (`docs/modules/types.md`, Decisions): when `secrets` is designed, it says how one is sealed and opened, and takes `types` into its `depends`.
- The list of messages in `types` starts with one ask, `shell.hello`, named for `shell` before `shell` is designed (`docs/modules/types.md`, Decisions): when `shell` is designed, it says who answers that ask, or takes it off the list and names its own.
- A helper that designs a module is not told how the kit reads a Decisions table: a row is the choice, its why and what was considered, with no column before them, and the choice holds the words "Taken, for review". The first design (`types`) learned it from the kit's code and from its reviewer. Say it where a helper reads it, or point a design's Map at `docs/modules/types.md` as the pattern.
- When `shell` is designed, it takes this from `lifecycle` (`docs/modules/lifecycle.md`, Interface): it calls `start` once and hands the life on to the parts it starts, says with `place` which of Whatnot's addresses are one screen, and may pass WXT's own sign that a newer copy has started on to the function `start` gives back. Its end-to-end tests are the first with the extension loaded: there the move and the extension's reload are proved on Chromium, which `lifecycle` proves on stand-ins and tried by hand.
- When the extension updates or reloads during a show, the copy of the script in the open page is cut off and `lifecycle` ends it, and Chrome starts no new copy until the tab loads again (tried on Chromium 158): the helper leaves the page mid-show. What the seller is told then, and whether an update can wait for the show's end, is for the design of `shell` (D10).
- Playwright's fake clock moves the timers of the page's own world and not those of the page's script (tried on Chromium 158): an end-to-end test cannot move one of the helper's timers, and has to wait for what the screen shows. To be weighed when `fake-whatnot` and the first walkthrough are designed.
- Lint sends the timers of the background part's modules through `lifecycle` too, all but `obs-link`'s, while ARCHITECTURE.md speaks of the page's script alone. The design of `lifecycle` serves both (`docs/modules/lifecycle.md`, Behaviour); the architecture's line could say so.

## Defects

Each line names its module: `- <module>: <what is wrong>`.
