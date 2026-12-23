---
module: log-store
state: approved
approved: 2026-12-23
kind: background
phase: 3
order: 11
depends: [types, router, shell]
files: [src/log-store/**, e2e/log-store/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/log-store/ && pnpm -s e2e e2e/log-store/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of log-store", size: S, state: landed}
  - {id: 2, kind: build, title: "keeping a show, line by line, and giving it back", size: M, state: todo}
  - {id: 3, kind: build, title: "deleting a show, and a full disk", size: S, state: todo}
---

# log-store: what holds viewers' names, kept on the seller's computer

## 1. Purpose

Keeps the log of each show: its lines, each with its time, in the seller's own browser and nowhere else (D3, D20). It keeps a show until the seller deletes it, and loses nothing when Chrome puts the background part to sleep mid-show (L2). Where labels are on it also keeps each show's sales and buyers, and what became of each label (D22). Viewers' names are kept here and nowhere else: `store` holds small settings and never what a stranger wrote.

## 2. Behaviour

A service of the background part. It shows a person nothing: a failure
is a reason, and the module that shows one chooses its words. "Tried"
in this doc means on Chromium 159, before the module was written.

**Where a log lies.** In a database of the browser's own (IndexedDB)
that belongs to the extension, on the seller's computer. The area that
`store` uses holds 10 MB in all, which a few long shows would fill. The
database takes up to 10 GB on the computer of the trial, and 20,000
lines took 2 to 4 MB there. The background part alone opens it. The
same call made from the page's script opens a database of Whatnot's
own, and finds nothing of the helper's (tried).

**A show** goes by its own code, which `shell`'s `showOf` takes out of
the address of its page ([shell.md](shell.md#2-behaviour)). It is there
from its first line, so a show left and opened again goes on in the same
log, and another show's code is another log. Beside its lines it has a
title, as last handed in, the earliest and the latest time that a line
of it bears, and the count of its lines.

**A line** has these words. One that a line has no use for is `null`.

| Word | Is |
|---|---|
| `at` | the time of day it came, as who hands it in says |
| `sort` | `say`, `join` or `notice`, a line of the chat; `item`, something came on sale; `sale`; `gap`, from this time on lines may be missing: with no `text` any, up to the next line; with one, that kind alone, up to the next line of it |
| `id` | what it is known again by. A sale's is `page-sales`' own |
| `who` | the viewer's name |
| `text` | the words. Of a `gap` that `show-log` hands in for one kind: `chat`, `items` or `sales` |
| `item`, `number`, `price` | the item's name, its number and the figure |
| `by`, `failed` | of a sale: its kind, and whether its payment failed |

The lines of a show are numbered from 1 in the order in which they are
kept, and are given back in that order. Nothing is sorted by `at`: after
a call that failed, `show-log` hands in the chat first and then the
items it held, so a later number may bear an earlier time. A viewer's
words are kept as the text they are and read by nobody here (D15).

**What it does.** Four asks, all from outside the background part:

| Kind | From | Asks | Answers | Reasons |
|---|---|---|---|---|
| `log-store.add` | `page` | a show, its title or nothing, lines, and whether they stood | nothing | `full`, `failed` |
| `log-store.shows` | `own` | nothing | every show, the one with the latest time first | `failed` |
| `log-store.lines` | `own` | a show, the number to go on after, and how many at most, up to 1,000 | the next lines, each with its number. Fewer than asked for: that was the end. A show that is not there has none | `failed` |
| `log-store.remove` | `own` | a show | nothing, also where it was not there | `failed` |

The page's script hands lines in and gets none back, not of the show it
is on either (D13). The door refuses it the other three.

**Handing in.** A call is kept whole or not at all, and is answered
once the database says that it is kept. So the background part may be
put to sleep between any two calls (L2).

- **A line with an `id`** is kept once in its show, by its sort and its
  `id`, whoever hands it in: a reload, a second tab, another module.
  Handed in again, it keeps its place, its number and its time. A word
  that is not `null` takes the place of the one before, as when a
  payment that failed was put right. A `null` takes nothing away.
- **Lines that stood.** A line of chat has no `id`. After a reload
  Whatnot's page still shows lines that were kept before it, and the
  page's script cannot look them up. It hands in all that stands and
  says so. This module then finds the longest run that both ends the
  chat kept so far and begins what stood, by sort, name and text, and
  keeps only what comes after it. A run counts where it is three lines
  or more, or all that stood, or all the chat kept: a shorter one may be
  chance. Where none counts, though chat was kept before, it keeps all
  that stood, after a `gap` with the time of the last line kept. So too
  where nothing stood: then the `gap` alone. The `gap` it adds has no
  `text`, and it adds none where the last line kept is such a one. One
  with a `text` does not keep it from adding its own. In doubt a line is
  kept twice and not lost, as when Whatnot took a line out of the chat
  between the two. One case is lost unseen: only one or two lines stand,
  they are new, and they are alike to the letter to the last ones kept.
- **Any other line** is kept each time it is handed in.

**No more room.** Where Chrome has none left, the answer is `full`:
nothing of that call is kept, and all that was kept before stands
(tried). The next call is tried like any other. Deleting works on a
full disk too (tried). The room comes back when Chrome tidies: at once
in most trials, and once not within 15 seconds.

**Deleting** takes a show and every line of it in one step, all or
nothing. A line handed in for that show afterwards begins its log anew.

**When something fails.** `failed` stands for all else that Chrome
refuses, a database of a newer helper's among it. No text of Chrome's
crosses, nothing is thrown, and nothing is tried again on its own (L3).
The next call opens the database anew.

**What it holds in memory** is the open database, for one waking.

**What it leaves to others.**

- Whether anything is kept at all: the switches of `show-log` (D20) and
  `live-labels` (D22). It keeps what it is handed.
- [show-log](show-log.md#2-behaviour): what to hand in, and when; its
  own `gap` lines; after a call that was not kept, handing in all that
  stands anew; the words for each reason; the list of shows, on its page
  `Past shows`; and that of two tabs on one show only one hands in, since
  a line of chat has no `id` to know it again by.
- `buyers`, `live-labels` and `show-search`: what they need to ask is
  theirs to design (Interface, "Where it grows").

## 3. Interface

Its face is `src/log-store/index.ts`, which the next slice writes, and
the build links each name here to its source.

```ts
type Line = {
  at: number                       // milliseconds since 1970
  sort: 'say' | 'join' | 'notice' | 'item' | 'sale' | 'gap'
  id: string | null
  who: string | null
  text: string | null
  item: string | null
  number: string | null
  price: string | null
  by: 'auction' | 'buy-now' | 'offer' | 'givvy' | null
  failed: boolean | null
}
type KeptLine = Line & { n: number }
type Show = { show: string; title: string | null; from: number; to: number; lines: number }   // the earliest and the latest `at`
type Failed = { kind: 'failed' }
type Full = { kind: 'full' }       // slice 3 adds it

// In the page's script: `show-log`, and later `live-labels`.
function askAdd(show: string, title: string | null, lines: readonly Line[], stood: boolean): Promise<Result<null, Full | Failed | Refusal>>

// In the helper's own pages: `show-log`'s `Past shows`, `playback`, `show-search`.
function askShows(): Promise<Result<readonly Show[], Failed | Refusal>>
function askLines(show: string, after: number, most: number): Promise<Result<readonly KeptLine[], Failed | Refusal>>
function askRemove(show: string): Promise<Result<null, Failed | Refusal>>   // slice 3

// In the background part: for the door's table, and for nobody else.
const entries: { [K in LogKind]: Entry<K> }   // one for each kind above
```

- `Result` is `types`'; `Entry` and `Refusal` are `router`'s. Slice 2
  puts its three kinds on the list in `types` and its entries into
  `src/entrypoints/background.ts`; slice 3 does so with
  `log-store.remove`.
- **Room without limit**, only after a yes to the open question: slice
  2 asks for it, as
  [shell.md](shell.md#3-interface) has every module do. That is
  `unlimitedStorage` among the permissions in `wxt.config.ts`, the same
  in what `pnpm -s manifest` lets through, with a test, and a line of
  this module's on `added`. `shell`'s own test of the manifest then
  holds with no edit, but would hold too if all of it were forgotten: a
  test in `e2e/log-store/` sees that the built manifest has the
  permission. D14 has to name it first, which is the owner's to write:
  after a yes that D14 does not have yet, slice 2 stops as blocked and
  does not land without the permission. After a no it leaves the
  manifest as it is.
- There is one face, as `store` has it: `entries` is marked for the
  build as a call that may be left out, and with it goes all that opens
  the database.
- **The caps** at the door: a show's code is a `name` of up to 100; a
  title and an item's name up to 1,000 characters, a viewer's name, a
  number and a price 200, `text` 5,000, `id` 2,000; and 10,000 lines to
  a call. `askAdd` cuts a longer text to its cap, so that one long line
  does not lose the call. Of more than 10,000 lines that stood it hands
  in the last 10,000, by which the end of the chat kept is still found.
  More than that of other lines the door refuses.
- **What it depends on:** the door's forms and its `ask`; Chrome's
  IndexedDB, which one file of this module names.
- **Where it grows.** A new sort is a name on the closed list. A new
  word is a field of `Line`: a line kept before it reads `null` for it,
  so nothing kept is rewritten. What another module must have kept or
  asked, as `buyers` a buyer's earlier shows, `live-labels` what became
  of each label and `show-search` a word in every show, is a kind, a
  background function or a table of its own beside these, in a slice
  that that module's design asks for. Whatever is kept of a show goes
  under its code, so that `remove` takes it too.
- A unit test of a module that asks gives a stand-in for `router`'s
  `ask`, as one that asks `store` does.

## Data and state

One database of the extension's, named `log-store`: not encrypted
(L19), never synced (D17), kept until the seller deletes a show, and
removed by Chrome with the helper.

| Table | A row | Found by |
|---|---|---|
| `shows` | a show: its code, title, earliest and latest time, count of lines, and the next number | its code |
| `lines` | a line, with its show's code and its number | show and number; and show, sort and `id`, where it has one, of which there can be only one |

The database has a version, a whole number from 1, raised by a slice
that adds a table or another way to find a row. Chrome then runs that
change once, whole or not at all, before anything else is read.

## 4. Acceptance

"In the page" means proved end to end in `e2e/log-store/`, in
Playwright's own Chromium behind `nowhere`, with no extension loaded: a
bundle of the test's own runs this module's answerers in an empty page
at a made-up address, on Chromium's real database. "On the helper" means
proved there on the built helper through
[loaded](shell.md#3-interface): an ask is sent from the page's script's
own world, or from an own page, for which the test opens the helper's
`manifest.json` in a tab (tried: it can send). The rest are unit tests
in `src/log-store/`. Slice 2 does lines 1 to 3, 6 and 7, slice 3 lines 4
and 5 and what line 6 says of `remove`. The build names each test's
file.

1. What was kept is there after the browser restarts, and after the background part has slept mid-show. On the helper: ten lines are handed in, the background part is stopped and seen gone, and ten more are handed in; `lines` gives the twenty in order, numbered 1 to 20, each word as it went in, a name that would be markup among them. After the browser restarts with the same profile it gives the same, and a line handed in then is number 21. A call that was answered with no failure is there however soon after it the background part is stopped. Proved by a test of each.
2. A sale handed over twice, by a reload, a second tab or two modules, is kept once. In the page: the same sale handed in twice, one call after the other and both at once from two pages, is one line. Handed in again with another price, with `failed` now true and with a buyer that is `null`, it has the new price, `failed` true, and the buyer, the number and the time it had. The same `id` in another show, or under another sort, is a line of its own. Lines without an `id` that are alike to the letter are each kept. Of lines that stood: with chat kept, the same chat handed in as `stood` adds nothing; with two new lines at its end it adds the two; with its older half gone from the page, the same; an item and a sale kept in between change nothing. With nothing in common it adds a `gap`, with the time of the last line kept, and then all of it. In a show with no chat kept it adds all, and no `gap`. An empty `stood` adds one `gap` where chat was kept, no second one when it comes again, and nothing where none was. Where the last line kept is a `gap` with a `text`, it adds its own all the same. A run of one or two lines that is neither all that stood nor all the chat kept counts as nothing in common; one that is either adds what follows it, with no `gap`. The rule itself is proved by unit tests, chat with equal lines in a row among them, and so is that of 12,000 lines that stood `askAdd` hands in the last 10,000, in order. Proved by a test of each.
3. Each show is a log of its own, and a show left and opened again goes on in the same log. In the page: lines handed in for two shows by turns come back under their own show alone, each numbered from 1. After more come for the first, `shows` gives both, the first one first, each with its title, the earliest and the latest time of its lines, and its count; so also where the line kept last bears an earlier time than one before it. A title of `null` leaves the one before. A call with no lines, for a show that is not there, makes none. `lines` with a number to go on after gives what follows it, no more than asked for, and pages asked for one after another give each line once, also while lines are being added. For a show that is not there it gives an empty list. Proved by a test of each.
4. Deleting a show removes every line of it. In the page: of two shows, one of 20,000 lines, that one is removed. `shows` gives the other alone, `lines` gives none of it, and the test, which reads the database's tables itself, finds no row with its code in any; the other show is as it was. Removing it again answers without a failure. A line handed in for it afterwards is number 1 of a log with that one line. Where Chrome stops the deleting half way, the answer is `failed` and the show is whole. Proved by a test of each.
5. When there is no more room it says so, and loses nothing kept before. In the page, with Chromium told to give the page's address 2 MB before anything is kept (tried): calls are answered until one gives `full`; the lines of every call before it are there, each once, and none of that call's; so also where the call held a line that was kept before under its `id`, which has its old words. The next call that finds no room gives `full` too. A show can still be removed. Once Chromium gives room again the next call is kept, numbered on from the last line kept. Where the database cannot be opened, or is a newer helper's, all four give `failed`, nothing is thrown, no text of Chrome's is in the answer, and what was kept stands. Proved by a test of each.
6. The script of Whatnot's page cannot read a log (D13): the store is opened by the background part alone, never by the page's script, whose storage is Whatnot's own. On the helper: `log-store.shows`, `log-store.lines` and `log-store.remove` sent from the page's script are each `refused` with `sender`, a `log-store.add` from an own page too, and after a show was logged the page's script finds no database at its own address. By unit tests: `entries` names `page` alone for `add` and `own` alone for the other three; and in memory Vite bundles a piece of code that uses `askAdd`, one with all four asks and one with `entries`: `indexedDB` is named in the last alone. Proved by a test of each.
7. A show of 20,000 lines is kept without slowing the screen. In the page: 20,000 lines handed in by 200 calls come back whole and in order, page by page. With them there, by a count of the test's own on the database's calls, handing in one line reads no line of the show, one with an `id` reads at most that one, and 200 that stood read back no more chat than 200 lines. By a unit test: `askAdd` sends one ask to a call and does nothing in the page's script but cut texts and what stood. Slice 2 measures it on the built helper with 20,000 lines there, and says so under Built: the page's script spends no more than 5 ms on handing in 100 lines, which is well under a frame, and one line is answered within 50 ms. Proved by a test of each, and the measure by hand.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and each can be undone later. Whether the helper asks Chrome for room
without limit is not among them: that is the open question.

| Decision | Why | What else was considered |
|---|---|---|
| A log lies in the extension's own IndexedDB. Taken, for review. | Tried with 20,000 lines: one more was kept in 1 to 2 ms, all were read in 0.3 s through messages. A step is whole or not at all, and one index holds "once" even with two tabs at a time. | The area `store` uses: 10 MB for all, no such step, and open to the page's script until closed. Files of the extension's own (OPFS): order, "once" and half-written files would be ours to solve. |
| The page's script hands lines in and gets none back. The list, the reading and the deleting are for the helper's own pages. Taken, for review. | Line 6, held at the door. The page's script stands on untrusted ground, and a log holds the names of every viewer of every show (D3). In mid-show nobody needs an old show's log. It means that the list of shows, saving one and deleting one stand on a page of the helper's own, not on its screen over Whatnot's: `show-log` asks the owner about [that page](show-log.md#7-open-questions). | The list on the helper's screen: a script that was bent could then read or delete every show. The lines of the running show alone: the door does not tell an asker's show. |
| What stood after a reload is matched here, with the end of the chat kept. Taken, for review. | The one who hears the chat cannot read the log, and a line of chat has no `id` that outlives a reload ([page-chat.md](page-chat.md)). It is done in the step that keeps them, so nothing comes in between. | Giving the page's script the last lines to compare: it would read the log. Keeping all that stood: each reload doubles the chat. An `id` made of the words and a count: Whatnot drops old lines, so the count starts elsewhere. |
| Where nothing matches, or no more than one or two lines that may be chance, all is kept, after a `gap`. Taken, for review. | A missing line cannot be brought back, one too many does little harm, and the log says that something may be missing. | Dropping what stood: lines nobody saw go lost unseen. |
| A line known by its `id` takes on later words, and a `null` takes nothing away. Taken, for review. | A payment that failed is put right, a name is mended ([page-sales.md](page-sales.md)), and after a reload a word may not be readable. | The first words for good: a log that shows a failed payment as it no longer is. A line for each change: `buyers` would count a sale twice. |
| One flat shape for every sort of line, with a closed list of sorts. Taken, for review. | The door checks known fields with caps, and has no form for "one of several shapes". A search looks for `who`, `item` and `number` in one place whatever the sort. | A shape for each sort: a field for each at the door, and each reader takes them apart. Any plain data: the door lets none through unchecked. |
| A show's two times are the earliest and the latest that its lines bear, whatever their numbers. Taken, for review. | After a call that failed, the line kept last may be an item heard before the chat above it. `Past shows` tells the seller when the last line came. | The times of the first and the last number: too early an end after such a call. |
| `full` is a reason of its own. Taken, for review. | Line 5, and the seller can do something about it: delete a show. | `failed` for both, as `store` has it: there the area is never near full. |
| A text over its cap is cut by `askAdd`. Taken, for review. | The door refuses a call whole, and one line would take the others with it. The caps are far over what a chat line or an item's name holds. | The call refused: a stranger's long line makes a gap. No cap: `router` has no such form. |
| Nothing for `buyers`, `live-labels` or `show-search` is built yet. The tables can be added to. Taken, for review. | They are designed in phases 4 and 9, and what became of a label has no words before `print-link` has. Tables added later touch nothing kept. | Guessing their tables now: code that nobody uses, to be changed at the first design. |
| Proved in a real browser beside the unit tests, and the done-check runs both. Taken, for review. | The promises are the database's own: a restart, two tabs, no more room. Tried: Chromium can be told to give little room. | A stand-in for the database: a dependency more (D19), and its idea of a full disk is not Chrome's. |
| `depends` gains `shell`. Taken, for review. | It has `loaded`, by which the lines on the helper are proved, the door's table for `entries`, and `added` for a permission. | Loading the helper in tests of this module's own: a second way past `nowhere` to keep right (L5). |

## 6. Map

- [show-log-note.md](../sources/show-log-note.md): the owner's wish.
  [PLAN.md, Decisions](../PLAN.md#decisions): D20 and D22 for what is
  kept and until when, D3 and D13 for whom, D14 for what the helper may
  ask Chrome for, D24 for why its identity comes first.
- [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L2, L3, L19.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  who may use the browser's storage, and how a failure is reported.
- [store.md](store.md): the pattern to take, one face with a marked
  `entries`; [index.ts](../../src/store/index.ts) for the mark,
  [bundle.test.ts](../../src/store/bundle.test.ts) for the test that
  proves it.
- [router.md](router.md): the forms, `Entry`, `ask`, who is `page` and
  who is `own`. [types.md](types.md): the list a kind goes on.
- [shell.md](shell.md): the show's code in the address, `loaded` with
  `sleep` and `again`, the door's table, the manifest and `added`.
- For a yes to the open question: [wxt.config.ts](../../wxt.config.ts),
  [manifest.mjs](../../tools/checks/manifest.mjs) with its test in
  `rules.test.mjs` beside it, and
  [added.ts](../../e2e/shell/added.ts). The first two are sensitive
  paths.
- [page-chat.md](page-chat.md): `stood` and `came`, and the kinds of a
  line. [page-sales.md](page-sales.md): a sale and its `id`.
- [show-log.md](show-log.md): what is handed in, when, and after a
  failure. It, [playback.md](playback.md),
  [show-search.md](show-search.md), [buyers.md](buyers.md),
  [live-labels.md](live-labels.md): who uses it.
- [fakes/whatnot/index.ts](../../fakes/whatnot/index.ts): `nowhere`,
  the way out that leads nowhere, for a test in the page.
- [eslint.config.js](../../eslint.config.js): refuses `indexedDB`
  everywhere. Slice 2 lets it through in `src/log-store/` alone, with a
  test in [rules.test.mjs](../../tools/checks/rules.test.mjs). It is a
  sensitive path (D19).
- `src/log-store/index.ts`: the face, once the next slice has written
  it.

## 7. Open questions

### May the helper ask Chrome for room without limit for your show logs? Without it Chrome sets a limit, and may throw logs away on its own when the computer's disk is nearly full. With it Chrome shows the person who installs the helper nothing more than today: we tried.

Decided: Yes, ask for it, by the owner, 23 December 2026.

- Yes, ask for it (recommended): the logs are meant to stay until you
  delete them, and Chrome's makers say that it then leaves them alone.
  That we have read and could not try, and some makers of other
  extensions report that it did not always hold. Saving a show as a file
  stays the sure way to keep one.
- No, live with Chrome's limit: the helper asks for one thing less.
  There is still room for thousands of shows on most computers, but on
  a nearly full disk Chrome may delete all the logs at once, with no
  word.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of log-store (2026-12-23).** Every section written, from
the owner's note on the shelf, the designs of `store`, `router`,
`types`, `shell`, `page-chat` and `page-sales`, and the stubs of the
five that use it. No code landed. What the doc gives as tried was tried
outside the repository, on Chromium 159, with a throwaway extension and
a page with no extension. Beyond the figures above: 20,000 lines went in
by 200 calls in 1.8 s; 100 lines sent from a page's script cost it 0.1
ms and were answered in 14 ms, 2,000 cost 1.1 ms and took 169 ms; a show
of 20,000 was deleted in 0.2 s; two tabs' calls at once kept one line;
what was kept was there after the background part was stopped and after
a restart. The permission `unlimitedStorage` added no line to what
Chrome says at install, and with it a limit set on the helper stopped
nothing. That it keeps Chrome from clearing the logs is from search
excerpts of Chrome's pages and its developers' forum, not tried. Not
tried: the matching of what stood, and a disk that is really full.

For `shell`: two of its tests held for the helper of that day alone, and
would have stopped the first kind that this module puts on the list.

affects: shell

**The look after `shell`'s own (2026-12-23).** The design stands.
`shell` 4 has landed: its tests now hold with any kind on the door's
list, so nothing there stops slice 2. After a yes to the open question
slice 2 itself asks for `unlimitedStorage`, and no slice of `shell`'s
does (Interface).

**The look after `show-log` 1 (2026-12-23).** The tables, the four asks
and the caps stand. As `show-log` asked, a `gap` may have a `text` that
names what may be missing, and such a one does not keep this module from
adding its own. A show's two times are now told apart from the order of
its lines (Decisions). Read, not tried.
