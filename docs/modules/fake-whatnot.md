---
module: fake-whatnot
state: built
approved: 2026-12-22
kind: fake
phase: 1
order: 5
depends: []
files: [fakes/whatnot/**, e2e/fake-whatnot/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/fake-whatnot/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of fake-whatnot", size: S, state: landed}
  - {id: 2, kind: build, title: "a hand-made seller page and its server for tests", size: M, state: landed}
  - {id: 3, kind: build, title: "the show's script: chat, joins and an auction on a clock", size: M, state: landed}
  - {id: 4, kind: build, title: "a saved copy's make drawn, with the show played into it", size: M, state: landed}
---

# fake-whatnot: a fake Whatnot seller page for tests

## 1. Purpose

A stand-in for Whatnot's live seller page that tests can load, since no builder can sign in to Whatnot (L5). It plays a made-up show on a clock: chat lines, joins, an auction. By itself its live page is made by hand from what is known of the page; given a make, it has the structure of a saved copy. Nothing in it is real, and nothing is copied from Whatnot's own code.

## 2. Behaviour

A tool for end-to-end tests. It is never part of the built
extension, and shows a seller nothing. A test hands it a browser
context of Playwright's, and from then on that context finds a
made-up Whatnot at `https://www.whatnot.com` and nothing else. It
opens no port, starts no browser and reads only its own files.

**What it answers.** Every ask of that context passes it: a tab's,
the page's script's and the background part's alike (tried). The
first line that fits is the answer:

| Asked for | Answer |
|---|---|
| one of the page's own files: its style, its script, a picture | that file |
| `addresses.live`, opened by a tab | the fake's page, which draws the live screen |
| any other address at `https://www.whatnot.com`, opened by a tab | the same page, which draws the other screen |
| anything else at `https://www.whatnot.com` | 404 |
| any other host, `whatnot.com` without `www` among them, or plain `http` | refused, and its address is kept for `refused` |

The page itself asks for nothing outside its host: what `refused`
holds was asked for by the helper or by the test. A route that a
test sets after `attach` is asked before the fake: there the fake
of a far side will stand. A socket passes no route, and only
`nowhere` stops one (both tried).

**The two screens.** It is one page. At `addresses.live` it draws
the live screen, and at every other address the other screen, with
no part of the show. A link in the page's top moves between the two
without a reload, and so do Back and Forward. On leaving the live
screen its parts are taken out of the page, and on the way back
they are made anew: other elements, the same words. A reload draws
the screen of the address it is at.

**The live screen** has five parts:

| Part | Holds |
|---|---|
| `head` | the show's title, the seller's name, how many are watching |
| `video` | the picture: upright, 1080 by 1920, or 720 by 1280 where the test asks. It is drawn once and plays in a `video`, from no file, beside a silent sound track |
| `chat` | the lines, oldest first, and a box to type in, which does nothing yet |
| `auction` | what is on sale: the item, the top bid and who made it, the time left. Or how the last one ended. Or that nothing is on sale |
| `lineup` | the products waiting, in order |

Its structure is a guess made by hand (L5), with a role and a label
where one belongs and class names that mean nothing: no page reader
is built on it. It also holds what a saved copy must not keep (D12): a script in the page and one in a
file; addresses, in a link to the host, in a link to another host
and in a picture; ids; attributes that hold the id of a viewer or
a product; and what looks like an email address and what looks
like a token, each once as words and once in an attribute, which
the face gives as `planted`: these stand under the parts, in none
of them. The page's own pictures are in its top alone, so that a
move asks for none. Every word is put in as text, never as HTML.

**A show** is data: a title, a seller's name, how many are
watching before anything happens, the line-up, and a list of
happenings, each at a time in milliseconds from the start. Two at
one time happen in the list's order, and those at 0 are on the page
as it opens.

| Happening | On the page |
|---|---|
| `say` | a line in the chat: who, and their words. Its `asks` is a note for a test and is not shown: telling a question is `questions`' job |
| `join` | a "joined" line: who, and the word "joined". One more is watching |
| `notice` | a line in the chat that is neither: its words |
| `start` | an auction begins: an item of the line-up, its opening bid in whole dollars, its length in seconds |
| `bid` | the top bid, and who made it |

The time left is in whole seconds, one less at each full second.
When it is out and there was a bid, the item is sold to the top
bidder: the auction part says so, a notice in the chat names the
winner, as `brass_lantern won Fennholt Field 38 for $17`, and the
item leaves the line-up. With no bid it ends unsold
and stays, and the chat says nothing of it. Five seconds on, the part says that nothing is on sale.
An auction runs from its start up to its end, and the end comes
before whatever else happens at that time: a bid then finds nothing
on sale, the winner's notice stands above that time's lines, and a
start then, or in the five seconds after, takes the end's place.
`attach` refuses a show that cannot happen, and names the
happening: times out of order, an item that does not wait, a start
while an auction runs, a bid with nothing on sale, and a bid too
low: under the opening bid, or no higher than the bid before. A show
or a make that `attach` refuses leaves the context as it was.

**The standard show**, `standard`, plays where a test gives none.
Every name in it is made up: no real person, shop or brand. None of
its names and messages is part of a word that a saved copy holds by
itself, as `hi` is of `hidden`: a search of a copy for them would
find it.

| At | What |
|---|---|
| 0:00 | three products wait, nothing is on sale, and three lines are in the chat: a message, a join, a notice |
| through its two minutes | at least 20 joins, ten of them at one same time; at least 12 messages from four viewers or more |
| among the messages | three that ask: one ends in a question mark, one has it in mid-line, one has none and begins as a question does by [questions' rule](questions.md#2-behaviour). No other has the mark or so begins. One whose only word is "joined". One that would be markup and a script if it were put in as HTML (D15) |
| 0:20 to 0:50 | the first product is on sale for 30 seconds from $1, gets three bids from two viewers, and sells |
| 1:10 to 1:25 | the second is on sale for 15 seconds, gets no bid, and ends unsold |
| 2:00 | the last happening. Two products wait |

**The clock.** For each tab the fake keeps three things: its show,
its time, which starts at 0, and its changes of structure. The live
screen is made from these alone, so it is the same page whenever
they are the same. Only `to` moves the time, and only forward. It
changes on the page what the show changed, and nothing else: a new
line is added under those there, which stay the same elements, as do
the picture and what is typed in the box. What another put into the page,
as the helper does, is let be. The page sets no timer and reads no time. While a tab is on the other
screen, or not opened yet, `to` still moves its time, and the live
screen is drawn as the show then stands. Playwright's own clock is
left alone.

**Changes of structure** are told to a tab, before it opens or
while it is open, and change the page at once. They stay through a
reload and a move: a part until its `restore`, new names for good.

| Told | The page then |
|---|---|
| `rename` | Every class name and id is another, and what points to an id follows it. Nothing else differs. Each call gives a next set of names, the same in every run |
| `remove` a part | The part is not in the page, whatever `remake` is told. The show goes on without it |
| `remake` a part of words: `head`, `chat`, `auction` or `lineup` | Its words are there in the same order, in other elements: each a plain `div` or `span` with no role, no label and no attribute but its class, all one level deeper, and no box to type in. What the show adds comes in the same make |
| `restore` a part | It is as the page first made it, with the show where it stands |

**A make** given to `attach` is drawn in the hand-made live screen's
place: data, `fake-from-capture`'s or a test's own, drawn as that
doc says under ["Drawn"](fake-from-capture.md#2-behaviour), the
show's words worded as on the hand-made page.

- A word with no spot is not shown, and one that the show lacks
  then, as a bidder before the first bid, is put in empty.
- A kind with no piece is drawn as the hand-made page makes it,
  marked `data-by-hand`: a guess still.
- Elsewhere the fake adds only what a copy never keeps: its script,
  its style, and to each element a class name that means nothing.
  The copy's made-up ids stand as they are until a `rename`.
- Nothing is planted and no link added: only Back and Forward lead
  from this live screen to the other, which is the fake's own.
- The picture plays in the first `video` of the `video` part, which
  may be that part itself, or not at all.
- The clock and the changes of structure hold as above. A part is
  the element at its spot, and remade it keeps its texts, the
  copy's made-up ones too, and no word that stood in a label.

`attach` refuses a make that cannot be drawn, and names what is
wrong: a page that is not whole, `html` with a `head` and a `body`; no spot for one of
the five parts, for `lines` or for `waiting`; a spot that leads to
nothing of its sort; another spot in the `auction` part, which gives
way to the piece of each state with all inside it.

**What it leaves to others.**

- Starting the browser and loading the extension: the test's, and
  `shell`'s. Running behind `nowhere` is each test's own, until
  the runner's settings do it (`docs/QUEUE.md`).
- What a seller presses, as starting an auction: no such control
  yet (`docs/QUEUE.md`).
- That a reader then says what it cannot find: its own acceptance.

## 3. Interface

Its face is [fakes/whatnot/index.ts](../../fakes/whatnot/index.ts).
An end-to-end test imports it by its path, and nothing in `src/`
may.

```ts
const addresses: { live: string; elsewhere: string }   // made up; `live` has the shape that the owner gave
const nowhere: { server: string }     // for the browser's `proxy` setting: it leads nowhere
const planted: { email: string; token: string }
const standard: Show

function attach(context: BrowserContext, options?: { show?: Show; picture?: 1080 | 720; make?: Make }): Promise<Fake>

type Fake = {
  tab(page: Page): Tab                // that tab's fake, opened yet or not
  refused(): string[]                 // each address it refused, in order
}
type Tab = {
  now(): number
  to(ms: number): Promise<void>
  rename(): Promise<void>
  remove(part: Part): Promise<void>
  remake(part: Exclude<Part, 'video'>): Promise<void>
  restore(part: Part): Promise<void>
}
type Part = 'head' | 'video' | 'chat' | 'auction' | 'lineup'
type Show = { title: string; seller: string; watching: number; lineup: string[]; happenings: Happening[] }
type Happening = { at: number } & (
  | { kind: 'say'; who: string; text: string; asks?: boolean }
  | { kind: 'join'; who: string }
  | { kind: 'notice'; text: string }
  | { kind: 'start'; item: string; from: number; seconds: number }
  | { kind: 'bid'; who: string; amount: number }
)
```

- `BrowserContext` and `Page` are Playwright's. `attach` takes any
  context, the one that holds the loaded extension among them, once,
  before a tab of it opens a whatnot.com address.
- `Make` is [fake-from-capture's](fake-from-capture.md#3-interface),
  written again in [make.ts](../../fakes/whatnot/make.ts), as
  neither module imports the other: `page` and `pieces` alone,
  which is all that the fake reads.
- A mistake of the test's throws, and the test fails: a show that
  cannot happen, a make that cannot be drawn, a `to` back in time
  or to no time, a second `attach`. It is no
  part of the helper, and gives no result of `types`.

## 4. Acceptance

Each line is proved by end-to-end tests in `e2e/fake-whatnot/`, run
in Playwright's own Chromium with no extension loaded, behind
`nowhere`. All nine are proved, line 9 on makes that its tests
write. What needs an extension was tried by hand, with a throwaway
one: its script saw 500 lines that one step added, and its asks
passed the route. It is proved where `shell` first loads one.
The tests pass on Chromium 153 and 159 with Playwright 1.63.0. A
made-up make of 5,000 elements, with 300 lines, was tried too: it
opened in 0.5 s, and a step of a second took 0.03 s.

1. A test can open it at a whatnot.com address without the network. In a browser whose only way out is `nowhere`, with the fake attached: a tab that opens `addresses.live` gets the fake's page at that address, as a secure page of `https://www.whatnot.com`, with its style, its script and its pictures. An ask for anything else at that host gets 404. An ask for another host, for `whatnot.com` without `www`, or by plain `http`, fails, and `refused` gives its address; with no such ask, `refused` is empty after the page has opened. A route set after `attach` answers in the fake's place. A second `attach` to the context throws. Without the fake, the same tab opens nothing. Proved by a test of each, in `e2e/fake-whatnot/opening.spec.ts`.
2. It has the live screen and another, and moves between them without a reload. `addresses.live` draws the five parts. `addresses.elsewhere`, and any other address at the host that a tab opens, draws none of them. A press of the link in the page's top, Back and Forward each change the address and the screen while the fake is asked for nothing. The parts drawn on the way back are other elements, and those from before are in no page. A reload draws its address's screen. Proved by a test of each, in `e2e/fake-whatnot/screens.spec.ts`.
3. The live screen is a page worth saving a copy of. Each of the five parts holds what its line of the table says, as the show's start has it, and the chat's box takes typing. The picture plays: its `video` is not paused, has not ended, and its time moves on, at 1080 by 1920, and at 720 by 1280 where `attach` was told so. Each thing that Behaviour says a saved copy must not keep is there at least once, both of `planted` as words and in an attribute. Proved by a test of each, in `e2e/fake-whatnot/live-screen.spec.ts`.
4. It can be told to change its structure (L1). After `rename`, `remove`, `remake` and `restore` the page is as the table of changes says, and for the rest as it was: its roles, labels, words and nesting after a `rename`, with each label still finding its control, and its other parts after a `remove`. A second `rename` gives a third set of names, and two runs give the same sets. Each holds when told before the tab opens and when told while it is open, with no reload, and a reload keeps it. Proved by a test of each, in `e2e/fake-whatnot/changes.spec.ts`.
5. It plays the same show every time, driven by the test's clock alone. After `to`, every happening up to and at that time is on the page, in order, and `now` gives that time. A tab moved to a time in one step and a tab moved there in many show the same page, element for element. Through a whole show the page calls for no timer, no frame and no time, counted by the test. With no `to`, the page is the show's start. A `to` back in time throws and changes nothing. A reload shows the page as it was, and so does a move to the other screen and back; a `to` while on the other screen, or before the tab opens, shows when the live screen is next drawn. Proved by a test of each, in `e2e/fake-whatnot/clock.spec.ts`.
6. The standard show has chat lines, "joined" lines, questions and an auction that starts, counts down and sells. Moved through the times of its table, the page shows each row, and the line of markup shows as its own characters and adds no element. In the first auction the time left reads 30 at 0:20, one less at each second, and 1 at 0:49; each bid shows as the top bid with its bidder; at 0:50 the part says that the item sold, to whom and for how much, the chat names the winner, and two products wait; at 0:55 nothing is on sale. The second ends unsold at 1:25, and its product still waits. The number watching is the show's own and one more for each join so far. `standard` holds, as data, every name and every word the page shows of it, and each `say` that asks is marked; of the messages, two of those alone hold a question mark. Proved by a test of each, in `e2e/fake-whatnot/standard-show.spec.ts`; how a message begins, by `questions`' line 1.
7. A test can give a show of its own. With `attach` given one, the page shows that show's start and plays its happenings. 500 lines at one same time are all in the chat, in the list's order, after one `to`. `attach` refuses a show that cannot happen, and names the happening, for each of the five ways Behaviour lists, a bid at the very time its auction ends among them. A start at that time is taken, and the winner's notice stands above that time's lines. Proved by a test of each, in `e2e/fake-whatnot/own-show.spec.ts`.
8. The show goes on, whatever is done to the structure. In a remade chat, the lines the show adds come in that same make. A part that was removed while the show went on shows, once restored, where the show stands. A `rename` in mid-show loses no line. Of two tabs of one context, a `to` or a change told to one leaves the other as it was. Proved by a test of each, in `e2e/fake-whatnot/goes-on.spec.ts`.
9. It draws a make, and the show plays into it. With `attach` given a make that holds a `div` inside a `p` and lacks a kind and a word's spot, the live screen, read in the browser, is as "A make" says, element for element, and holds nothing beyond it: at the start, and at each time of the standard show's table, the bidder empty before the first bid. The picture plays in the part's `video`, and with a make that has none there, none plays. Lines 4, 5 and 8 hold on this page too, a remade part without its label's word. Proved by a test of each, in `e2e/fake-whatnot/own-make.spec.ts`, which also holds what `attach` refuses.

## 5. Decisions

Each was taken by a helper, at the design on 2026-12-22 or at a
look since. The module shows a seller nothing, and each can be
undone later.

| Decision | Why | What else was considered |
|---|---|---|
| It answers from inside the browser context, by Playwright's routes, and opens no port. Taken, and kept, as the owner answered on 22 December 2026. | Tried: the page sits at a real whatnot.com address, secure, with no certificate to make, in any context a test brings, and an extension's script runs in it. The same routes refuse and record every other ask. | A server on a local port with the host's name mapped to it: a certificate, a port and a process to look after. Pages opened as files: no whatnot.com address, so the extension would not start. |
| The show has a clock of its own that only `to` moves, and the page sets no timer. Taken, and kept, as the owner answered on 22 December 2026. | A test never waits, and cannot forget to stop a clock. Playwright's clock moves the page's own timers and none of the helper's (tried), so it would join nothing together. | Timers in the page under Playwright's paused clock: left unpaused, the show plays by real time. |
| The live screen is made from a tab's show, time and changes alone, and a reload keeps all three. Taken, and kept, as the owner answered on 22 December 2026. | "The same show every time" is then one rule a test can hold, element for element. A live show does not start again when the seller reloads. | A show that starts at 0 with each load: a reload in mid-auction would show nothing on sale. |
| A show is data: one standard show, which holds the hard lines, and room for a test's own. A question is marked in the data and not on the page. Taken, and kept, as the owner answered on 22 December 2026. | A walkthrough looks for the show's words in a saved copy. The hard lines are draft lines of modules to come: `page-chat` 2 and 3, `questions` 1, `quiet-chat` 4. The mark lets a test hold `questions` to the show, and the fake does not decide what a question is (D4). | A show written as code: no words to read. A tame show: each walkthrough writes the hard lines again. |
| The hand-made page is a guess and says so. It has roles, labels and class names that mean nothing, and plants each kind of thing a saved copy must drop. Taken, and kept, as the owner answered on 22 December 2026. | In phase 1 it is ground for `shell` to load on and for a capture to scrub: a page with nothing to scrub proves nothing (D12). Readers come after the real structure, and class names that mean nothing keep anyone from leaning on them (L1). | The structure as tools that read Whatnot's page have it: stale, and one of them may not be copied (L9). |
| Three changes of structure, each for any part: `rename`, `remove`, `remake`. Taken, and kept, as the owner answered on 22 December 2026. | L1 both ways: a reader must live through new class names, and must say so when its part is gone or made another way. `remake` is the silent break: the words are there, and nothing to find them by. Being general, they will do for a captured page too. | A list of breaks for each reader: no reader is designed yet. `remove` alone: it never shows a reader that finds its part and misreads its lines. |
| The picture is drawn once in the page and plays in a `video` from no file, in both sizes. Taken, and kept, as the owner answered on 22 December 2026. | Tried on Chromium 153, which CI runs, and 159: the `video` is not paused and its time moves on, with no timer and no frame called for, also when moved within the page, as `page-video` will need. On 153 one drawing alone did not move the time: the silent sound does. No file to keep, and no picture of anyone. | A video file: bytes in the repository. A picture that moves: a timer in the page. An `img`: `page-video` could not see it play. |
| What the builders do not know is kept plain and not guessed at: both addresses are made up, in one place; an auction has a fixed length, and its end shows for five seconds; nothing is there for a seller to press. Taken, and kept, as the owner answered on 22 December 2026. | No builder has seen Whatnot's addresses, its rules for an auction's last seconds or its controls, and a saved copy drops addresses (D12). Which address is the seller live page is `shell`'s to say ([lifecycle.md](lifecycle.md)). | Guesses dressed as Whatnot's own: a reader proved against one, and each to undo. |
| Proved end to end alone, and the done-check stays. The face gives `nowhere`. Taken, and kept, as the owner answered on 22 December 2026. | It lies outside `src/`, where alone unit tests are looked for. One proxy setting, said once, for every test that must reach nothing real (L5). | Unit tests of the show's data: the runner's settings would have to change, which are a coder's (D19). |
| Given a make, the fake draws it and adds only class names: no link, nothing planted. A kind that the make lacks is drawn as on the hand-made page, marked as a guess. Taken, and kept, as the owner answered on 23 December 2026. | `fake-from-capture` leaves the drawing here, and its line 1 lets the page hold no more than a copy never keeps. No copy shows an item just sold, and a show with a sale must play; the mark keeps a reader off the guess (L1). | A show refused where its kind lacks. Nothing drawn there: a show poorer in silence. |
| Of the standard show's three questions, one alone has no mark. Taken, and kept, as the owner answered on 23 December 2026. | `questions`' line 1 names one such, whichever rule the owner chooses. | Two without. |
| The page's script is TypeScript, made plain as it is served, by the compiler the project has. Taken, for review, on 2026-12-23. | Lint and the type check hold it, and nothing is built first. | Plain JavaScript: no check reads it. |
| Where the show stands is worked out beside the test, and the page is told that alone, never the show. Taken, for review, on 2026-12-23. | One function holds the show's rules, for the page and for the refusals of `attach`. The page only draws. | The show played in the page: its rules in two places. |
| The whole page is drawn from a tree held as data, and `to` changes what differs between two. Taken, for review, on 2026-12-23. | One way for the hand-made page, a remade part and a make, which is a tree already. A reader sees lines come as on a live page. | Each part made anew at each `to`: a reader would be told of every line again. A second way of drawing for a make: two to keep alike. |
| A make that cannot be drawn is refused by `attach`, with what is wrong. Taken, for review, on 2026-12-23. | Drawn all the same, it would leave a part of the show out in silence, as every line where `lines` is inside the auction (L1). | Drawn as far as it goes. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  where a fake lives and how a test may run.
- [PLAN.md, Decisions](../PLAN.md#decisions): D7, D12 and D15.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1 and L5.
- [eslint.config.js](../../eslint.config.js): what lint holds in
  `fakes/` and `e2e/`: strict TypeScript, no text put in as HTML,
  no wait for a fixed time. `fakes/captured/` is not this module's.
- [tools/checks/rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture` is what a saved copy may not hold, and so what the
  page plants. [.gitleaks.toml](../../.gitleaks.toml): the secret
  scan reads this module's files too, `planted` among them.
- [shell.md](shell.md), [try-capture.md](try-capture.md) and
  [page-capture.md](page-capture.md): the first to use it.
  [fake-from-capture.md](fake-from-capture.md): the make, and how
  it is drawn.
- [attach.ts](../../fakes/whatnot/attach.ts): what is answered, and
  what is kept for a tab. [stand.ts](../../fakes/whatnot/stand.ts):
  the show's rules. [page/](../../fakes/whatnot/page/main.ts): the
  page's files; one put there is served. In it,
  [parts.ts](../../fakes/whatnot/page/parts.ts) is the hand-made
  structure, [copied.ts](../../fakes/whatnot/page/copied.ts) a
  make's, and [tree.ts](../../fakes/whatnot/page/tree.ts) puts
  either on the page.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Built on 2026-12-23, in three build slices after the design of
2026-12-22. What all four settled is in the sections above.
affects: fake-from-capture
