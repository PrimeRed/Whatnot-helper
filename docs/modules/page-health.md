---
module: page-health
state: approved
approved: 2026-12-23
kind: page-reader
phase: 2
order: 2
depends: [types, lifecycle]
files: [src/page-health/**, e2e/page-health/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-health/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-health", size: S, state: landed}
  - {id: 2, kind: build, title: "the checks and their plain report", size: S, state: todo}
---

# page-health: whether Whatnot's page still has what the helper needs

## 1. Purpose

Tells, while the helper runs, which of the things it needs can no longer be found in Whatnot's page (L1, L18). It mends nothing: when a part is missing the helper says so and steps aside (D10).

## 2. Behaviour

A library in the page's script, for the parts that find something
in Whatnot's page: the readers, and later the parts that act there.
It knows nothing of Whatnot's page: each reader brings its own
finder. It changes nothing in the page, keeps nothing and sends
nothing. It shows nothing itself: its one line for the seller goes
to `screen`, which shows it in its notice.

**A need** is what a reader asks of it, for as long as a life
lasts: which part of the helper it is, a finder, and a function
`each`. The finder is the reader's own. Handed the page, it gives
for each place that the reader needs, under a name, every element
that fits. A place is found where exactly one element fits. With
none, and with two, it is not found: nothing here picks one (L1).

**A part** is one of the closed list under Presentation: one for
each module of the plan that finds a place in Whatnot's page. A
part with a need is in one of three states:

| A part is | When | Its reader | The seller |
|---|---|---|---|
| `seeking` | its need was just set and a place is not found; or it was whole, and a look no longer finds each place once | has no life: it reads nothing and gives out nothing | reads nothing of it yet |
| `whole` | a look found each of its places once | was called, by `each`, with those elements and a life for them | reads nothing of it |
| `off` | it has been seeking for five seconds on end | as when seeking | reads the line that names it (Presentation) |

- From `seeking` and from `off` alike, the look that finds every
  place makes the part whole: `each` is called, and the line names
  it no longer. Nothing is loaded again for it.
- The life that `each` gets ends the moment the part is no longer
  whole, and with it goes all that the reader set in it
  ([lifecycle.md](lifecycle.md#2-behaviour)). A reader that sets
  everything in that life has stopped without doing a thing for it.
- Where a look finds each place of a whole part once, and one of
  them at another element, that life ends and `each` is called with
  the new elements: the end first, so that at no time both are set.
- A part with no need is in no state: it is not whole, and no line
  names it. A part with two needs is whole when both are.

**When it looks.** A look runs the finders and compares.

- For one need, within the call that sets it.
- For one part, within a call of `whole`: a part that acts asks
  before each press, and gets the page as it is then (D16).
- For a whole part of which a place has left the page: at once, at
  the page's word that elements were added or taken out.
- For every need, once a second: by a timer, and at the page's word
  where the last such look is a second or more ago, since Chrome
  may slow a timer in a tab that is out of sight.

So a place that leaves the page is lost at the page's word of it,
a part is back within a second of its place being there, and what
changes without such a word, as an attribute or a text's own
characters, is seen within a second.

**What throws.** A finder that throws has found nothing: its part
is not whole, and the other needs are looked for all the same.
Where `each` throws, its life ends at once and the part is not
whole; `each` is not called again until a look finds another
element at one of its places. Either error is handed to the browser
as an uncaught error of the script's own world, which Whatnot's
page does not see: once, and not again at each look while the part
stays as it is. A reader's fault on a page it did not expect is the
very break this module is for (L1): it ends as a part that is off.

**What it tells.** `health` hands a listener how things stand, at
once and then at each change: the parts that are off, in the list's
order, and the line, which is empty when none is. It is plain data
([types.md](types.md#2-behaviour)), with no element and no word of
Whatnot's page in it (D15), so a feature may hear it too.

**When a need's life ends,** as when Whatnot's page moves on, the
need is gone: its reader's life ends, and its part is in no state.
With no need left, nothing of this module's is set.

**What it leaves to others.**

- Finding anything: each reader's design says what its places are
  and by what it knows them, roles, texts and structure before
  class names (L1), from the outline of the owner's copies.
- Where and how the line shows, that a screen reader hears it
  (D18), and whether the helper's screen gives way to Whatnot's own
  while a part is off (D10): `screen`'s.
- What a feature shows in its own place while its reader's part is
  off, and what halts when one goes off mid-way (D16): the
  feature's, and the acting parts', which ask `whole`.
- A place that is there only at times, as while a show is live
  (L5): its reader's, which sets a need for what is there for as
  long as the need stands (`docs/QUEUE.md`).
- Telling the builders: nothing is sent anywhere (D17). They see a
  break in the owner's next copy
  ([fake-from-capture.md](fake-from-capture.md#7-open-questions)).

## 3. Interface

Its face is `src/page-health/index.ts`, which the next slice
writes, and the build links each name here to its source.

```ts
type Part = 'video' | 'chat' | 'lineup' | 'auction' | 'run' | 'post' | 'givvy'

function need<Name extends string>(
  life: Life,
  part: Part,
  find: (page: Document) => Readonly<Record<Name, Iterable<Element>>>,
  each: (places: Readonly<Record<Name, Element>>, life: Life) => void,
): Stop

function whole(part: Part): boolean     // looks for that part anew, then answers

function health(life: Life, hear: (event: Health) => void): Stop
type Health = PageEvent<'health', { off: readonly Part[]; line: string }>
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  The life that `each` gets is a part of the one `need` was given.
- A reader calls `need` with the life that `shell` started it with.
  This module has no line in `shell`'s list of the page's parts: it
  starts with the first need and stops with the last.
- A finder is a function of the page it is handed, and of nothing
  else.
- A new part is one more name in `Part`, with its words under
  Presentation: added by a slice of the module that brings it, once
  that module's design has asked the owner its words, as a kind
  goes onto the list in `types`.
- A reader's unit test uses the real module, on a page that the
  test makes, and moves the fake clock by a stretch.

## Presentation

Everything a person reads of this module is one line, which
`screen` shows in its notice. The open question asks whether it is
right.

| Part | Its module | In the line |
|---|---|---|
| `video` | `page-video` | the video |
| `chat` | `page-chat` | the chat |
| `lineup` | `page-lineup` | the line-up |
| `auction` | `page-auction` | the auction |
| `run` | `page-run` | starting an auction |
| `post` | `page-post` | posting in the chat |
| `givvy` | `page-givvy` | starting a givvy |

| When | The line |
|---|---|
| one part is off | `Off: the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.` |
| several are off | `Off: the chat, the auction, starting an auction. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them.` |
| none is off | no line |

The names stand in the table's order, with commas between. The line
shows once a part has been seeking for five seconds, changes as
parts go off and come back, and goes when the last is found again.
Nothing says that a part is back.

## 4. Acceptance

Each line is proved by unit tests in `src/page-health/`, in jsdom
under Vitest's fake clock, on the real `lifecycle` and on pages
that the tests make, with finders of the tests' own. The build
names each test's file. The page's word comes a turn after a
change, with the clock not moved: a test waits for that turn, and
moves the clock by a stretch (tried). That the line shows on the
built helper when the fake's page loses a part needs a reader and a
screen: `docs/QUEUE.md` asks it of the first reader's design.

1. When Whatnot's page lacks something a page reader needs, the seller is told which part of the helper is off, in plain words. With a need set for a place that is not on the page: `health` hears no part off while the clock moves 4.9 seconds, and at five seconds hears that part off, with Presentation's line for one part, word for word. Each of the seven parts gives the line with its own name. With three parts off, the line for several names them in the table's order, in whatever order they went off, and when one is found again it names the other two. A listener set while a part is off hears so at once. A place that is found within the five seconds is never called off. What `health` hands on comes back the same from a structured clone. Proved by a test of each.
2. A page reader that cannot find its place stops, and does not guess. With no element that fits, and with two that fit, `each` is not called. With two places of which one is found, `each` is not called. With a whole part whose place is taken out of the page: at the page's word, the clock not moved, the life that `each` got has ended, and a listener, an observer and a timer that the reader set in it are not called again. The same at the next look once a second element fits. `whole` says no in each of these, within its call, and no for a part with no need. A finder that throws has found nothing: its part is off at five seconds, another need's place is found in the same look, and the error reaches the `error` event of the script's own world, once. Where `each` throws: its life has ended, `whole` says no, the error reaches that event, `each` is not called again while the same elements fit, and at five seconds `health` hears the part off, with its line. A part with two needs, one of them without its place: `whole` says no, and the part is off at five seconds. Proved by a test of each.
3. When the page is whole again, the part comes back without a reload. With a part that is off, and its place put back as another element: within a second of the clock `each` is called once, with that element and a new life; `health` hears no part off and an empty line; and the page's address is as it was. With a place taken out and another that fits put in, in one turn: the life before has ended before `each` is called with the new element, and no part is called off. After `each` threw, it is called again once another element fits. Proved by a test of each.
4. It looks when it must, and no more. With its place on the page, `each` is called within the call of `need`. Through a minute in which a test adds 600 lines to the page in 60 turns, each finder is called no more than 61 times. A place that stops fitting with no word of the page, by a role taken away and by a text's own characters changed, is lost within a second. `whole` looks within its call: it says yes for a place put there in the same turn, and `each` has been called. With the time moved on two seconds and no timer run, as in a tab out of sight, a place put into the page is found at the page's word (tried). Proved by a test of each.
5. It leaves with the life, and leaves nothing. When the life given to `need` ends, and when the function `need` gave back is called: the life that `each` got has ended, `health` hears the part off no longer, and `whole` says no. After the last need has gone, a change of the page and a minute of the clock call no finder, and the module has no observer and no timer set. A need set after that is served as the first was. Of two needs with a life each, the second goes on being served after the first one's life has ended: its place, taken out, is lost at the page's word, and found again within a second. A listener of `health` is not called once its life has ended. Proved by a test of each.
6. It reads Whatnot's page and changes nothing in it. Through a part's whole round, sought, whole, lost, off and back, an observer of the test's own, set on the page's root for elements, attributes and texts, sees no change but the test's. Proved by a test.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-23, and each can be undone later. What a person reads, and
when, is not among them: that is the open question.

| Decision | Why | What else was considered |
|---|---|---|
| Each reader brings its own finder, and this module holds the one rule: a place is found where exactly one element fits. Taken, and kept, as the owner answered on 23 December 2026. | The readers build on this module, and Whatnot's page is not seen before the owner's copies (D12): what a place looks like is each reader's design. The rule has one home, so no reader can take the first of several (L1), as [fake-from-capture's map](fake-from-capture.md#2-behaviour) fails a place not found once. | Every reader's places listed here: one file to mend at a break, but it would know each reader's page before one is designed. A reader that finds for itself and reports a loss: seven rules for two that fit. |
| A whole part's reader gets a life, which ends at the loss, and is called again when the part is back. Taken, and kept, as the owner answered on 23 December 2026. | "Stops" then holds for whatever the reader set, with nothing it could forget, as `lifecycle`'s `start` does for a move. Coming back is the same call as starting, so it needs no reload and no code of its own. | An event that tells the reader of a loss: one observer it forgot goes on reading a part that has left the page. |
| The parts are a closed list, kept here: the seven modules of the plan that find a place. Taken, and kept, as the owner answered on 23 December 2026. | What the seller reads of a part then has one home, and is asked of the owner once. The type check refuses a part that is not on the list, and no text of a caller's or of Whatnot's page can reach the line (D15). | Each reader giving its own name as text. Parts named for the features, as the quiet chat: this module would have to know which feature leans on which reader. |
| The line's words are kept in this module, and `screen` shows them. Taken, and kept, as the owner answered on 23 December 2026. | Line 1 is this module's to meet, and a failure reaches the screen's notice in plain words (ARCHITECTURE.md): the words stand with the fault they tell of, and with the parts' names. | `screen` wording it from the list of parts: this module's fault in another module's design, and a second home for the parts' names. |
| It looks at every need once a second, and at once for a need just set, for a part asked about and for a place that has left the page. One observer of the page serves all. Taken, and kept, as the owner answered on 23 December 2026. | Tried on a page of 39,000 elements: a look of six finders took 1.7 ms, so once a second is a fifth of a per cent of the time, and 60 words of the page cost the observer 0.6 ms in all. The word tells a loss with no wait, and stands in for a slowed timer. | A look at each word: a busy chat gives one a frame. The timer alone: a loss known up to a second late, and later out of sight. Attributes and texts watched too: a word for every change of style on the page. |
| A throw of a finder's or of `each` is a place not found, and the error is handed on once. Taken, and kept, as the owner answered on 23 December 2026. | An error is never swallowed (ARCHITECTURE.md), and the seller is told all the same (L1). One reader's fault must not keep the others from being looked for (D10), nor fill the browser's record once a second. | Letting it through: the look would stop at the first reader that broke. Calling `each` again at each look: the same fault once a second. |
| It starts with the first need and stops with the last, with no line in `shell`'s list. Taken, and kept, as the owner answered on 23 December 2026. | A reader then needs only its own call, in the page and in its unit test, and no order in an entry file, which is a sensitive path, has to be right. | A part of its own on the list, before the readers: a reader started without it would find nothing, and say nothing. |
| Proved by unit tests alone, and the done-check and `depends` stay. Taken, and kept, as the owner answered on 23 December 2026. | All of it is a tree and a clock, which jsdom and the fake clock give (tried). On Chromium it needs the extension, a reader and a screen, none of which it may build on. | An end-to-end test with a made-up reader: a line in `shell`'s list for a test alone. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D10 for stepping
  aside, D16 for the halt, D15 and D17 for what the line and the
  event may hold.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1 and L18
  for why the module is, L5 for a show that is not live.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and what a module may use.
- [lifecycle.md](lifecycle.md): a life and its parts, `start`,
  `watch`, `every`, and how another module's unit test uses it.
  [types.md](types.md): the shape of an event.
  [shell.md](shell.md): the life a reader is started with.
- [fake-from-capture.md](fake-from-capture.md): "The outline", from
  which a reader's design takes its places, and its third open
  question, on when the owner saves a new copy.
  [fake-whatnot.md](fake-whatnot.md): `remove`, `remake`, `restore`
  and `rename`, by which a reader's end-to-end test breaks the page.
- [screen.md](screen.md): the notice. [page-video.md](page-video.md)
  and [page-chat.md](page-chat.md): the first two readers.
  [page-capture.md](page-capture.md): the pattern of a page
  reader's doc.
- [eslint.config.js](../../eslint.config.js): what a `page-*`
  module may name: the page's `document`, no random number, and an
  observer or a timer through `lifecycle` alone.
- `src/page-health/index.ts`: the face, once the next slice has
  written it.
- The shelf holds nothing for this module.

## 7. Open questions

### Are these the right words for when the helper cannot find something on Whatnot's page? With one part off: "Off: the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it." With several off: "Off: the chat, the auction, starting an auction. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them." The line shows once a part has been missing for five seconds, and goes when it is found again.

Decided: Yes, these words, by the owner, 23 December 2026.

The names of the seven parts, the two lines and when they show are
under "Presentation", and the answer covers them all.

- Yes, these words (recommended): the line begins with what is off,
  so one glance is enough while live, and it says what to do. The
  parts are named: the video, the chat, the line-up, the auction,
  starting an auction, posting in the chat, starting a givvy. The
  five seconds keep the line from flashing while Whatnot's page
  loads or redraws a part. Several parts off are still one line:
  when Whatnot changes its page, several may go at once. When the
  part is found again the line goes, and nothing more is said.
- Yes, and say when a part is back: the same words, and when a part
  is found again "Back: the chat." shows for ten seconds, so that
  you know when to leave Whatnot's own screen for the helper's. One
  more line to read while live.
- Shorter: only "Off: the chat. Use Whatnot's own screen for it.",
  with the same names and the same five seconds. Less to read, and
  it does not say why.
- Other words: answer in your own words, with the line or the name
  and what it should say.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-health (2026-12-23).** Every section
written, from ARCHITECTURE.md, the decisions and the lessons, the
designs of `lifecycle`, `types` and `shell`, and the stubs of the
nine modules that build on this one; the shelf holds nothing for
it. No code landed. What the design leans on was first tried
outside the repository. In Chromium 159 with Playwright 1.63.0, on
a made-up page of 39,012 elements: six finders, by role, label,
structure and text, took 0.3 ms each and 1.7 ms together; one
observer of the page's root, for elements added and taken out, was
called 60 times for 600 lines added over 60 frames, 0.6 ms in all;
a part taken out was known at the page's word, where the observer
of the page, set first, was called before the reader's own; a role
taken away gave no word. In jsdom 31.3.0 under Vitest 5.1.2, with
the fake clock on: the page's word came a turn after the change,
with the clock not moved; a throwaway of the design, with a
stand-in for a life, passed a test of a place found at once, lost
at the word, off at five seconds with its line, and back within a
second as another element, of two that fit, of a burst of 600 lines
with no more than one look a second, of a finder that throws, of
nothing left set after the last need, and of a place found at the
page's word with the time moved on and no timer run. There `reportError`
reached the page's `error` event, and an error thrown in a turn of
its own reached the test runner instead. Acceptance went from three
draft lines to six: the three are lines 1 to 3, and lines 4 to 6
hold what the design added. The front matter stays as it was. Five
lines went to `docs/QUEUE.md`.
