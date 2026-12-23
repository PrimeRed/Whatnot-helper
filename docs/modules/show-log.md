---
module: show-log
state: approved
approved: 2026-12-23
kind: feature
phase: 3
order: 12
depends: [types, lifecycle, router, shell, store, log-store, screen, page-health, page-chat, page-auction, page-sales, fake-whatnot, fake-from-capture]
files: [src/show-log/**, e2e/show-log/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/show-log/ && pnpm -s e2e e2e/show-log/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of show-log", size: S, state: landed}
  - {id: 2, kind: build, title: "the switch with its plain line, and writing a show down", size: M, state: todo}
  - {id: 3, kind: build, title: "the list of shows: save as a file, delete", size: S, state: todo}
---

# show-log: writes each show down as it happens

## 1. Purpose

"save out the entire chat for each unique show", "we should plan logging everything now". While its switch is on, writes down each show from start to end, each line with its time: every message, join and notice in the chat, what was on sale with its name and number, and who won it and for how much. Off until the seller turns it on after a plain line that says what is kept, where, and until when (D20). It lists the shows kept, saves one as a file, and deletes one. It is what `playback` will play, so what it writes is enough to play a show in real time and to find an item or a viewer in it. No AI (D4).

## 2. Behaviour

Two parts: one on the helper's screen, which has the switch and writes,
and a page of the helper's own, `Past shows`, which lists. The first
hears the `page-*` readers and never touches Whatnot's page. The logs
themselves are [log-store](log-store.md#2-behaviour)'s. "Tried" in this
doc means on Chromium 159, with a throwaway extension or page, before
the module was written (Built).

### The switch

A feature in the page's script, which `shell` starts after `screen`. It
fills a place of its own, `log`, at the top of the chat's side. At its
start it asks `store` whether the log is on. Answered `taken` or `none`
for the place, it does no more, and writes nothing: a log that nobody
can see is on is not kept.

| The switch | The seller presses it | Then |
|---|---|---|
| off | the plain line opens under it, each time, with two buttons | nothing is kept yet |
| off, the plain line open | `Turn on` | it is on, `store` keeps that, and writing begins |
| | `Not now`, or the switch again | the line closes, and it stays off |
| on | | it is off at once, with nothing asked, and `store` keeps that |

- With a reason in place of `store`'s answer it is off, and a fault says
  so until the next turn: nothing is kept without a yes.
- Where `store` does not keep a turn, the turn holds in this page, and a
  fault says so until the next turn.
- The switch holds for every show, until it is turned off. A tab asks
  `store` anew when its window gets the focus and when its turn to write
  comes (below), and goes by the answer. A reason then changes nothing,
  and after a turn that was not kept it does not ask until the next one:
  the seller's last press stands.
- "Stop everything" leaves it as it is: the log does nothing on
  Whatnot's page ([stop-all](stop-all.md#2-behaviour)).

### Writing

**One tab writes a show.** A line of chat has no lasting identity, so
two tabs would each log it. Before it writes, a tab takes the browser's
own lock for the show (`navigator.locks`), named after this module and
the show's code. The one that has it writes. Another waits, hands
nothing in, and says so on its switch. When the first is closed,
reloaded, turned off or leaves the show, the next has the lock (tried).
It asks `store` whether the log is still on before it hands anything in,
and then begins as after a reload. A tab that is turned off lets go only
once `store` has answered, so the next one finds it off. Whatnot's page
can see the lock's name (tried), which says no more than the address.

**What is handed in.** With the lock, it reads the chat, the auction and
the sales, and hands each thing to `log-store` as it is heard. `at` is
the time of day at which it was heard. A word not named here is `null`.

| Heard | The line |
|---|---|
| a `say` of the chat | `say`: `who`, `text` |
| a `join` | `join`: `who` |
| a `notice` | `notice`: `text` |
| `selling`, where the last state read was not `selling`, or was of another name or number | `item`: `item`, `number` and the `price` that stood then |
| a sale that stood, came or changed | `sale`, with its `id`: the buyer as `who`, `item`, `number`, `price`, its kind as `by`, and `failed` |

- Chat that `page-chat` tells as `stood` goes in as lines that stood, in
  a call of its own, an empty one too. `log-store` then knows what it
  has already, so a reload neither doubles the chat nor loses it.
- A sale handed in again keeps its place and its time, and takes on the
  new words.
- `unread` ends no auction: the same name and number after it are the
  same item. A reload while an item is on sale writes that item down once
  more: nothing on the page tells it from a new one.
- What stood on the page as the log was turned on is kept, with the time
  at which it was turned on: a reader cannot tell when it came. The
  plain line says so. The same holds of what still stands from a time
  when the log was off.
- The show's title goes with each call, as it was read last, or nothing.

**In order, one call at a time.** What is heard while a call is under
way waits, and goes in the next, in the order in which it was heard. So
a burst is one call, and nothing is drawn for a line.

**A show begins** with its first line, and has no end of its own. A page
on which nothing happens makes no log.

### When something is missed

| What happens | The screen | The log |
|---|---|---|
| a call ends in `full` | a fault says that there is no room, until a call is kept again, for 10 seconds at least | see "Catching up" |
| a call ends in `failed`, `unanswered`, or a refusal but for `sender` | the same, in other words | the same |
| a call is refused with `sender`: the page has left the show | nothing | nothing |
| the chat, the auction or the sales, once read, are called off by `page-health` | that module's own line names it | a `gap`, whose `text` names what may be missing: `chat`, `items` or `sales` |
| the log is turned off in mid-show | the switch | a `gap` |

**Catching up.** What a call held that was not kept is not sent again as
it was: after `unanswered` nobody knows whether it was kept (L3). With
the next thing heard, but no sooner than 10 seconds after, the chat and
the sales are read anew, and all that stands is handed in as after a
reload, the chat first. So `log-store` adds what it lacks, and nothing
twice. Where the chat no longer reaches back to the last line kept, it
puts a `gap` there. The items that came on sale meanwhile are held, and
follow; one may be there twice. Each line has the time at which it was
first heard, which is held by its number and without its words. Until a
call is kept, nothing else is handed in.

- A `gap` for something turned off or called off is handed in only once
  this page has had a line kept: a page where nothing happened makes no
  log by it.
- A `gap` with no `text` may miss anything, up to the next line. One
  with a `text` misses that kind alone, up to the next line of it.
- What waited when the page was closed or left comes back after a reload,
  where it still stands.

### Past shows

A page of the helper's own, in a tab of its own, which a button beside
the switch opens. The page's script may not open it itself: it asks the
background part, which does, with no permission more (tried). Each press
opens a tab.

It is there because Whatnot's page must never reach a log (D13):
`log-store` gives the list, the lines and the deleting to the helper's
own pages alone.

| The seller | The page |
|---|---|
| opens it | lists every show, the latest first: its date and time, its title, when its last line came, how many lines |
| presses `Save as a file` | reads the show, page by page, and gives Chrome one file to save. Whatever comes in after the last page read is not in it |
| presses `Delete` | asks once, in that show's row. Nothing is deleted yet |
| then `Delete the log` | deletes it, and reads the list anew, as at no other time but its opening |
| or `Keep it` | the row is as before |

- One thing goes on at a time: until it is done, the page's other
  buttons take no press.
- Deleting the show that is running takes what was written so far; with
  the log on, its next line begins a log anew.
- A failure stands in the row it is of, or in the list's place, until
  the next press.

**The file** is a table in text (CSV, in UTF-8 with a mark that Excel
goes by), one row for each line in the log's order, under a row of
headings (Presentation). Every word is as the log has it, but for one
thing: a cell that begins with `=`, `+`, `-`, `@`, a tab or a line break
gets a `'` before it. A spreadsheet would take it for a formula, and
strangers wrote these words (D15). The file's name is the date, the time
and the title, each sign that a file's name may not hold made a space,
80 characters at most.

Once saved the file is the seller's: deleting the show here does not
delete it.

**What it leaves to others.**

- Keeping lines once, in order, over a reload; how much room there is:
  `log-store`.
- The bids, and that an item did not sell: nobody asked for them in the
  log.
- Playing a show, and finding a word in one: `playback`, `show-search`.
- A way to `Past shows` with no show's page open: `settings`
  (`docs/QUEUE.md`).

## 3. Interface

Its face is `src/show-log/index.ts`, which the next slice writes, and
the build links each name here to its source.

```ts
const showLog: PagePart   // its line in shell's list of the page's parts, after screen

// Slice 3. In the background part: for the door's table.
const entries: { 'show-log.open': Entry<'show-log.open'> }
// Slice 3. In the helper's own page: called once by its entry file.
function startPastShows(root: Element): void

// e2e/show-log/hands.ts: for any module's end-to-end test.
function logSwitch(page: Page): Locator             // on the helper's screen
function turnLogOn(page: Page): Promise<void>       // the switch, then the yes under the plain line
function openPastShows(page: Page): Promise<Page>   // slice 3: gives the tab that opened
function shows(pastShows: Page): Locator            // slice 3: one for each show, its date and title in it
```

| Kind | From | Asks | Answers | Reasons |
|---|---|---|---|---|
| `show-log.open` | `page` | nothing | nothing, once the tab is there | `failed` |

- `PagePart` is `shell`'s, `Entry` is `router`'s; `Page` and `Locator`
  are Playwright's. The hands hold this module's words for other
  modules' tests, as `try-run-next`.
- It depends on faces alone: `fill` and `notice`; `read` of `page-chat`,
  `page-auction` and `page-sales`; `health`; `askRead` and `askSave`;
  `askAdd`, `askShows`, `askLines` and `askRemove`; and `ask` for its own
  kind.
- `entries` is marked for the build as `store`'s is.
- The own page is one more file in `src/entrypoints/`, as
  [shell.md](shell.md#3-interface) says. It is the first there is, and
  adds nothing to the manifest.
- **What it asks of `shell`,** before slice 2 can start: the show's code,
  which `seller-page.ts` alone takes out of an address, on that module's
  face: `showOf(address: URL): string | null`.
- **What it asks of `page-auction`,** before slice 2 can start. The
  show's title, by a function beside `watching` and like it: `titled(life,
  hear)`, which tells the title as Whatnot's page has it, or `null` where
  it is not found once, and holds nothing else up. And one more field of
  `selling`: `number`, the item's own number where Whatnot has it at a
  spot of its own, or `null`; one inside the name stays in the name.
- **What it asks of `log-store`:** the meaning of a `gap` with a `text`,
  as above, in its table; and that a `gap` with one does not keep it from
  adding its own.
- **What it asks of `screen`:** the place `log` on its closed list, at
  the top of the chat's side, above `chat`. It is as high as what it
  holds, and takes that from `chat` alone, as `write` does. By `screen`'s
  own rule slice 2 adds the name, with its part in lines 1, 3 and 6
  there.
- **Where it grows.** A new thing to write down is a row of the table
  under "What is handed in", and a new word a column at the file's end.
- A unit test calls the part with a life of `lifecycle`'s, after the
  real `screen` is started as [its doc](screen.md#3-interface) has it,
  with stand-ins for the three `read`s, `titled`, `health`, `ask` and the
  lock, which jsdom lacks.

## Data and state

One item of [store](store.md#2-behaviour), added to its list, and to the
two kinds in `types`, in slice 2: `show-log.on`, version 1, open, saved
by `page`. Its value is `true` while the switch is on, its start is
`false`, and nothing of a show or a viewer is in it (D3).

The logs are `log-store`'s. This module holds the lines that wait for the
next call, and in `Past shows` the list, and a show's lines while they
are made into a file.

## Presentation

Every word of the module's own. The open questions ask whether they are
right.

On the helper's screen, in the place `log`:

| Where | Reads |
|---|---|
| the switch | `Show log: off`, `Show log: on` |
| the switch, while another tab writes this show | `Show log: on, in another tab` |
| the switch, from a call that was not kept until one is | `Show log: on, not writing` |
| the button beside it, from slice 3 | `Past shows` |
| the plain line, under the switch | `From now on the helper writes down each show: every chat line and who wrote it, who joined, what was on sale, who bought it and for how much. The chat and the sales that are on the page now are kept too. It is all kept in Chrome on this computer, and sent nowhere. Each show stays until you delete it under Past shows. Removing the helper from Chrome deletes them all.` |
| its two buttons | `Turn on`, `Not now` |

In the notice, each as a fault:

| When | Reads |
|---|---|
| there is no room | `The show log has no room left, so this show is not being written down. Press Past shows and delete a show you no longer need.` |
| something else was not kept | `The show log could not write something down. It tries again with what comes next, and the log shows where something is missing.` |
| `store` did not answer at the start | `The helper could not see whether the show log was on, so it is off. Press Show log to turn it on.` |
| `store` did not keep that it is on | `The show log is on, but the helper could not save that. After you load this page again, look whether it is still on.` |
| `store` did not keep that it is off | `The show log is off, but the helper could not save that. After you load this page again, look whether it is still off.` |
| the page of past shows did not open, until the next press of the button | `Past shows did not open. Press it again.` |

In `Past shows`:

| Where | Reads |
|---|---|
| the tab and the heading | `Past shows` |
| under the heading | `Kept in Chrome on this computer until you delete them. Removing the helper from Chrome deletes them all.` |
| a show | `23 December 2026 at 19:04`, in the way the computer writes a date; then its title, or `No title`; then `Last line at 21:40. 4,310 lines.`, with the date too where that is another day, and `1 line` for one |
| its buttons | `Save as a file`, and while it is made `Saving`; `Delete` |
| after a press of `Delete` | `Delete the log of this show? It cannot be brought back.`, with `Delete the log` and `Keep it` |
| while the list is read | `Looking for your shows.` |
| with no show | `No shows yet. Turn on Show log on the helper's screen, and your next show is written down.` |
| the list could not be read | `The helper could not read your shows. Load this page again.` |
| a file could not be made | `Not saved: the helper could not read this show. Try again.` |
| a show could not be deleted | `Not deleted: something went wrong. Try again.` |

In the file:

| Where | Reads |
|---|---|
| the headings | `Time`, `What`, `Name`, `Words`, `Item`, `Number`, `Price`, `How`, `Payment failed` |
| `Time` | `2026-12-23 19:04:12`, by the computer's clock |
| `What` | `Message`, `Joined`, `Notice`, `On sale`, `Sold`, `Gap` |
| `How`, of a sale | `Auction`, `Buy now`, `Offer`, `Givvy`; empty where it is not known |
| `Payment failed` | `Yes`, else empty |
| `Words`, of a gap | `Something may be missing here.`; `Chat may be missing from here on.`, and so with `Items` and `Sales` |
| the file's name | `2026-12-23 19.04 Vintage Seiko night.csv` |

The row is 40 px high; `on` is on green with a border, and `off` on
plain grey, so that it is told by colour and by word (D18). Text is 16
px, light on dark, in the shared look. In a side 315 wide the two longest
switches put `Past shows` on a second row, 68 px in all. The plain line
makes the place 202 px high at 693 wide, 290 at 360 and 312 at 315
(tried). `Past shows` is dark too, in one column 800 px wide at most.

## 4. Acceptance

Proved by unit tests in `src/show-log/`, in jsdom under the fake clock,
with the stand-ins of Interface, and end to end in `e2e/show-log/`, on
the built helper through `shell`'s `loaded`, on the fake drawn from the
project's own make. There a test turns the log on by the hands, and reads
a log by asking `log-store` from an own page, for which it opens the
helper's `manifest.json` in a tab
([log-store](log-store.md#4-acceptance)). What the readers cannot read on
that make, the unit tests hold. The build names each test's file. Slice 2
builds lines 1 to 6, 9 and 10 for the helper's screen, slice 3 lines 7
and 8, and those two for `Past shows`. `shots.spec.ts` saves a picture of
the row off, on and with the plain line open, at 693 and 315 wide, and of
`Past shows` with three shows, with one asked about, and with none.

1. Off when the helper is first installed, and on only after the plain line. In a new profile the switch reads `Show log: off`, and after the standard show has played, `log-store.shows` gives none. A press shows the plain line, word for word as Presentation has it, the sentence on removing the helper among it, and nothing is kept yet; `Not now`, and the switch again, close it, and it is off. `Turn on` turns it on. Turned off and on again, the line shows again. After a reload, and after the browser restarts, it is as it was left. Where `store` gives `failed`, `denied` or `unanswered` at the start it is off, `askAdd` is never called, and the fault shows until the next turn; where a turn is not kept, the turn holds and its fault shows until the next. When the window gets the focus, the switch goes by what `store` has then; after a turn that was not kept, off or on, and at a reason, it stays as it was. Where `fill` answers `taken` or `none`, nothing is read or handed in. Proved by a test of each.
2. With it on, every message, join, item and sale of a fake show is in the log, in order, each with its time of day. End to end, on the standard show and on `everySale`, moved through in steps: the log holds each `say`, `join` and `notice` of the show once, in its order, with its words to the letter, each item that came on sale once, after the lines before its start and before those after it, and each sale once, with its buyer, item, price and kind. By unit tests under the fake clock: `at` is the clock's time as each was heard; a time or a price that changes writes no second item; the same name after `unread` writes none, after `sold`, `unsold` or `idle` one, and so does the same name with another number; an item's number and the show's title go in where they are told, and `null` where not. A viewer's name and words that would be markup are in the log as their own characters. Proved by a test of each.
3. A reload, a loss and a change in mid-show neither double nor lose. End to end: after a reload in mid-show, with lines that came meanwhile, the log holds each line of the chat and each sale once. After the fake's `remove` of the chat for less than five seconds and its `restore`, the same, and no `gap`. A payment that fails and is mended is one sale, whose `failed` follows. By a unit test: `stood` of the chat is handed in as lines that stood, in a call of its own, an empty one too. Proved by a test of each.
4. Two tabs on one show write it once. End to end: with the log on in both, the second reads `Show log: on, in another tab`, and the show's next lines are in the log once. After the first is closed, and in another run after it leaves the show, the second reads `Show log: on` and writes on, with no line twice. After it is turned off in the first, the second reads `Show log: off`, never having had the focus, and no line comes to the log. Turned off while it waits, a tab lets go of its waiting. Two tabs on two shows both write. Proved by a test of each.
5. When something could not be written down, the screen says so, and the log shows where the gap is. By unit tests, with a stand-in for `askAdd` that gives `full`, `failed`, `unanswered` and `refused` with `shape`, each in turn: the fault of Presentation and `Show log: on, not writing` show; nothing is handed in for 10 seconds; with the next thing heard after that, the chat that stands goes in as lines that stood, each with the time it was first heard, then the items held, then the sales; the switch reads `Show log: on` once a call is kept, and the fault goes then, or after 10 seconds where that is later. With `refused` and `sender`: no word, and no more calls. With `health` naming the chat, the auction and the sales, each after it was read: one `gap` for each, with its `text`; before it was read, none. Turned off in mid-show: a `gap` after the last line; with nothing kept on this page, none. End to end, with the background part made to fail by the test: the fault shows; once it works again the log holds each line of the chat once, those that came meanwhile among them, and a reload then adds none. Where the last line kept has left the chat meanwhile, a `gap` stands between. Proved by a test of each.
6. It does not slow the screen. By a unit test: 500 lines heard in one turn are one call; with a call under way, what is heard until its answer is one more, in the order heard; there are never two at once. Nothing in the place is drawn anew while lines are kept. Slice 2 measures on the built helper, with the log on, what a burst of 500 lines costs the page's script in this module, and says so under Built: 5 ms at most. Proved by a test of each, and the measure by hand.
7. The list names each show by its date and title, and one press saves a show as a file. End to end: `Past shows` opens in a tab at one press, and lists two shows, the latest first, each as Presentation has it; one with no title reads `No title`; with none, the words for none. One press of `Save as a file` gives one file, named as Presentation has it, whose rows, read back by a CSV reader of the test's own, are the log's lines in order under the headings, an emoji, a quotation mark, a comma and a line of markup among them. By unit tests: a cell that begins with each of the six signs has a `'` before it; each sort of line, each kind of sale and each `gap` reads as Presentation has it; a show of 2,500 lines is asked for in three pages, and each line is there once; a title with `/`, `:` and 300 characters gives a name that holds; where a page of lines fails, no file is given and the row says so; where the list fails, its words stand in the list's place; where `show-log.open` gives `failed` or `unanswered`, its fault shows until the next press of `Past shows`. Proved by a test of each.
8. Deleting a show asks once. End to end: after `Delete` the show is in the list and in the log still, and the row asks; `Keep it` leaves it; `Delete the log` removes it from the list and from `log-store.lines`, and the other show is as it was. No other press deletes. While one is being saved or deleted the other buttons take no press. By a unit test: where `askRemove` fails, the show stands, and the row says so. What a stranger wrote and a title that would be markup stand as text, and add no element. Proved by a test of each.
9. Nothing of a log leaves the computer (D17), and Whatnot's page gets none of it (D13). End to end, through a show that is logged, listed and saved: the fake refused no address, and no request left for another. By unit tests: `entries` names `page` alone for `show-log.open`, which asks nothing and answers nothing; what Vite bundles of `showLog` names neither `askShows`, `askLines` nor `askRemove`'s kinds, and none of `entries`. No item of `store` holds a word of a show. Proved by a test of each.
10. The seller can see at a glance that it is on, works it by keyboard alone (D18), and it leaves with its life. In windows 1920 by 950, 1280 by 590 and 900 by 480 the switch lies whole in `screen`'s place `log`, above the chat, in each of its states, with nothing to scroll sideways; on and off differ in word and in colour; a screen reader finds a switch with its state. With the plain line open, `questions` is where it was in the first two; in the third, where the side scrolls within itself, Tab brings `Turn on` and `Not now` into sight. Tab reaches each control in the place and in `Past shows`, Enter and Space press it, after `Delete` the focus is on `Keep it`, and after a deletion on the heading. The accessibility check finds nothing in either, in each state. After the life has ended the place is empty, the lock is free, nothing more is handed in, and an answer that comes then changes nothing. After the fake's move to the other screen no element of the module's is in the page. Proved by a test of each.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. The words, the page of past shows and the kind
of file are not among them: those are the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| The switch is on the helper's screen, at the top of the chat's side, in a place of its own. Taken, for review. | Line 10: in sight for the whole show, over the chat that it keeps. It takes hold in the turn of the press, off too. | On `Past shows` or the settings page: the show's page has no word of a change made there ([store](store.md#2-behaviour)), and would go on writing after an off. In the corner's box: that is for ways out and stops (D16). |
| The plain line opens in the place itself, each time it is turned on. Taken, for review. | It is read where the press was, and covers neither the video nor "Run next" (D8). | A box lifted over the screen. The first time alone: another person at the same computer never reads it. |
| Off when `store` cannot say. Taken, for review. | Viewers' names are kept only by a yes (D20), and the fault says what to do. | On, as it may have been: kept without a yes. |
| One tab writes, by the browser's own lock for the show. Taken, for review. | Tried (above). Chrome frees the lock itself when a tab goes. | A mark in `store`: left standing by a tab that crashed. Both writing: each line twice. |
| Chat that stands is handed in whole at each start. Taken, for review. | `log-store` matches by it, and it may hold lines nobody heard. | Only what comes after the start: lines lost unseen. |
| After a failed call all that stands is handed in again, 10 seconds later at the soonest. Taken, for review. | `log-store` can then tell what it lacks. Lines left out of the middle would keep it from matching, and the next reload would double the chat. | The next call going on after a `gap`: just that. The same call sent again: twice there after `unanswered`. |
| A part that is called off gets a `gap` that names it, and only from `page-health`'s five seconds on. Taken, for review. | A redraw of Whatnot's is no loss: the reader tells what came. The chat may go on while the sales are lost. | A `gap` at each loss: a log full of them. One `gap` for all: it would seem over at the next chat line. |
| An item is written when it comes on sale, with the price that stands then. Its bids are not. Taken, for review. | D20 names items and sales. What it sold for is on the sale. | Each change of the price. |
| The title comes from `page-auction`, by a function beside `watching`. Taken, for review. | Only a `page-*` module reads the page (L1), and that one already reads the show's head. | A reader of its own: a module for one line. The seller naming each show: work after a show. |
| `depends` loses `page-lineup`, and gains what it uses. Taken, for review. | What waits is not logged. | Logging the line-up: nobody asked. |
| `Past shows` is opened by the background part, one tab to a press. Taken, for review. | Tried: it needs no permission, and Whatnot's page cannot open one of the helper's. | Finding the tab that is open. A window of its own. |
| Proved by unit tests and end to end; the done-check runs both. Taken, for review. | The lock, the tab, the file and the reload are Chromium's. | Unit tests alone, as the draft had it. |

## 6. Map

- [show-log-note.md](../sources/show-log-note.md): the owner's wish.
  [PLAN.md, Decisions](../PLAN.md#decisions): D20 for what is kept and
  the plain line, D3, D13, D15 and D17 for viewers' words, D1, D18.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L2, L3, L19.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, `shots.spec.ts`.
- [log-store.md](log-store.md): the words of a line, lines that stood,
  what each reason means, the caps, reading and deleting.
- [page-chat.md](page-chat.md), [page-auction.md](page-auction.md),
  [page-sales.md](page-sales.md): what is heard, and when `stood` comes.
  [page-health.md](page-health.md): `health`.
- [screen.md](screen.md): the places and how one is added, `fill`,
  `notice`, the shared look. [chat-box.md](chat-box.md): the pattern of a
  place that grows, and of what a design asks of `screen`.
- [store.md](store.md): an item's line, a marked `entries`.
  [router.md](router.md): an entry, who is `own`.
- [shell.md](shell.md): the parts' list, the door's table, an own page,
  `loaded`; [seller-page.ts](../../src/shell/seller-page.ts), which knows
  a show's code.
- [page-capture](../../src/page-capture/index.ts): how a file is given.
- [fake-whatnot.md](fake-whatnot.md): the standard show, `everySale`,
  `remove`, `restore`.
- [playback.md](playback.md), [show-search.md](show-search.md): who reads
  what is written here. [try-run-next.md](try-run-next.md): the
  walkthrough that the hands are for.
- `src/show-log/index.ts`: the face, once the next slice has written it.

## 7. Open questions

### Is this the right switch for the show log on the helper's screen, and are these the right words? It is a row above the chat: a switch that reads "Show log: off", or in green "Show log: on", and beside it a button "Past shows". When you turn it on, this opens under it first: "From now on the helper writes down each show: every chat line and who wrote it, who joined, what was on sale, who bought it and for how much. The chat and the sales that are on the page now are kept too. It is all kept in Chrome on this computer, and sent nowhere. Each show stays until you delete it under Past shows. Removing the helper from Chrome deletes them all." with the buttons "Turn on" and "Not now". Turning it off takes one press. With the same show open in two tabs, the second reads "Show log: on, in another tab". When something could not be written down, the switch reads "Show log: on, not writing", and a red line across the top says "The show log has no room left, so this show is not being written down. Press Past shows and delete a show you no longer need." or "The show log could not write something down. It tries again with what comes next, and the log shows where something is missing."

Decided: Yes, this switch and these words, by the owner, 23 December
  2026.

The four other red lines, for a choice that could not be read or saved
and a page that did not open, are under "Presentation".

- Yes, this switch and these words (recommended): you see for the whole
  show whether it is being written down, and nobody turns it on without
  having read what is kept. It takes a row 40 px high from the chat.
- Yes, but show the long text only the first time: later one press turns
  it on. Somebody else at your computer may then never read it.
- Yes, but with a shorter text: "The helper writes down each show, with
  your viewers' names, chat and purchases. It stays in Chrome on this
  computer until you delete it, or remove the helper." Quicker to read,
  and it no longer says that what is on the page now is kept too.
- Other words, or another place: answer in your own words, with the line
  or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Is it right that your past shows open in a tab of their own, and are these the right words there? They cannot be on the helper's screen, since that lies on Whatnot's page, and Whatnot's page must never be able to read your logs. The tab is headed "Past shows", and under that "Kept in Chrome on this computer until you delete them. Removing the helper from Chrome deletes them all." Each show reads like "23 December 2026 at 19:04, Vintage Seiko night. Last line at 21:40. 4,310 lines." with the buttons "Save as a file" and "Delete". "Delete" asks once: "Delete the log of this show? It cannot be brought back." with "Delete the log" and "Keep it". With none: "No shows yet. Turn on Show log on the helper's screen, and your next show is written down." When something fails: "The helper could not read your shows. Load this page again.", "Not saved: the helper could not read this show. Try again." or "Not deleted: something went wrong. Try again."

Decided: Yes, a tab of its own and these words, by the owner, 23
  December 2026.

The few words left, as "No title" and "Saving", are under "Presentation".

- Yes, a tab of its own and these words (recommended): the logs stay out
  of Whatnot's reach, and the page has room for many shows. Your show's
  tab stays open beside it.
- Yes, but in a small window of its own: you can lay it beside the show.
  One more window to keep track of while live.
- Other words: answer in your own words, with the line and what it should
  be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### What kind of file should "Save as a file" give you? It holds the whole show, one line for each thing that happened, with your viewers' names in it.

Decided: A table that opens in Excel or Google Sheets, by the owner, 23
  December 2026.

- A table that opens in Excel or Google Sheets (recommended): the columns
  are "Time", "What", "Name", "Words", "Item", "Number", "Price", "How"
  and "Payment failed", and "What" reads "Message", "Joined", "Notice",
  "On sale", "Sold" or "Gap". You can sort it, search it, and pick out
  one buyer or only the sales. A gap reads "Something may be missing
  here." The other words in it, as "Buy now" and "Givvy", and the file's
  name are under "Presentation".
- Plain text that reads like the chat, as "19:04:12 watchfan22: is the
  bezel original?": nicer to read from top to bottom, and it opens
  anywhere. You cannot sort it or add up the sales.
- Both, by two buttons on each show: one more button to look past.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of show-log (2026-12-23).** No code landed. What the doc
gives as tried was tried outside the repository. Beside
what stands above: a tab that waits for the lock can give up, and a file
of 20,000 rows, 1.2 MB, was saved from an own page under the project's
policy for such pages. Not tried: the real `screen` and the readers, which
are not built, a file opened in Excel, and the lock over a reload of the
extension, which leans on `lifecycle` ending the life.

affects: shell, screen, page-auction, log-store
