---
module: run-sheet
state: approved
approved: 2026-12-23
kind: feature
phase: 3
order: 6
depends: [types, lifecycle, shell, store, action-guard, page-health, screen, page-lineup, page-auction, page-run, fake-whatnot, fake-from-capture]
files: [src/run-sheet/**, e2e/run-sheet/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/run-sheet/ && pnpm -s e2e e2e/run-sheet/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of run-sheet", size: S, state: landed}
  - {id: 2, kind: build, title: "the sheet, and Run next with the last settings", size: M, state: todo}
  - {id: 3, kind: build, title: "Run next 3, and stopping after this one", size: S, state: todo}
---

# run-sheet: what is next, and one tap to run it

## 1. Purpose

"I would like one-click runs for multiple projducts with my last settings". Shows what is next with the last-used settings in one line, a big "Run next", and "Run next 3" to run several in a row. It remembers the settings last used. It does not edit a listing.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills `screen`'s place `run`. It hears what waits from
`page-lineup` and what is on sale from `page-auction`, and has
`page-run` start an auction. It never touches Whatnot's page itself,
and uses no AI (D4). "Tried" in this doc means on Chromium 159, on a
page made for it (Built).

**At its start** it asks `screen` for the place. Answered `taken` or
`none`, it does no more: nothing is read, asked or started.
Otherwise it draws the sheet, asks `store` for the last settings,
hears `page-lineup`'s `read`, `page-auction`'s `read` and
`page-health`'s `health`, and makes one `starter` of `page-run`'s, all
with the life that `shell` gave it.

**The sheet,** from the top: the next product's name, the settings
it will run with, "Run next", "Run next 3", one line that says what
goes on, the two products after the next, and "Change settings",
under which the four fields open. What stands above the buttons has
a fixed height, so no button moves in the place when a name is long,
the line changes or the fields open (tried). A line in `screen`'s
notice makes the whole place lower, and the buttons with it. A name is
put in as text (D15).

**What is next** is the first product of Whatnot's own line-up, by the
owner's answers. One that nobody bid on stays there, and so does one
that sold while more of it are left: each is next again. One that is
sold out leaves the list, and the one after it is next. To go on
sooner, the seller moves or takes out a product on Whatnot's own screen.

- **A row** passes over a product whose auction in it ended with no
  `sold` told, or it would run that one three times. Of one that sold it
  may sell three. It passes over as many of a name, from the top, as
  ended so, and forgets them at its end.
- While that product is itself on sale, nobody can tell whether it is
  next again. It stays in its place, under another heading
  (Presentation), with those after it below.
- With another tab than "Auction" open on Whatnot's own screen,
  `page-lineup` tells `null`: no product is shown, and none started.

**The last settings** are four, `page-run`'s own: the starting bid,
the seconds, what a late bid puts the time back to, and Sudden Death.
Each has a value, or is empty. A value goes over what the product's
listing has, for every product from then on. An empty one is not
handed to `page-run`, so it stays as Whatnot's form has it: at first all
four are. With
Sudden Death on, the late bid's is not handed on, nor shown, since no
time is then added.

| The seller | The settings |
|---|---|
| leaves a field, or presses Enter in it, with a value it can take or empty | It is a last setting at once, shown, and saved. A press on "Run next" leaves the field first, so it runs with what was just typed (tried). |
| is still typing, or going through a list | It does not count yet. A product that a row starts meanwhile runs with what is shown above the buttons. |
| leaves a field with anything else | The field says what it takes. The setting stays as it was, and neither button starts anything until that is put right or the fields are closed, which drops it. |

Until `store` has answered, "Change settings" is off too, so that no
answer goes over what was just typed. What the seller sets on Whatnot's
own screen is not read. Of two tabs, the later save holds after a reload.

**What it does at each moment.** A button that is off is dimmed, says
so to a screen reader, keeps the focus (tried), and does nothing.

| It is | When | "Run next" | "Run next 3" | The line says |
|---|---|---|---|---|
| starting | from the press to `page-run`'s answer | off | off, or the row's stop | what it starts |
| on sale | `selling` stands, or a row's auction was not told to end yet | off | off, or the row's stop | what is on sale |
| between two of a row | the row's pause runs | starts the next at once; off with none in sight | the row's stop | what comes, and in how many seconds |
| off | `health` names the line-up, the auction or starting an auction | off | off | to use Whatnot's own screen |
| waiting | the settings, the line-up or the auction was not told yet; or `page-auction` tells `unread` | off | off | that it waits |
| out of sight | `page-lineup` tells `null` | off | off | to open the tab "Auction" |
| empty | the line-up is empty | off | off | how the last row ended, or nothing |
| ready | a product is next, and `sold`, `unsold` or `idle` stands | starts it | starts a row | how the last row ended, or nothing |

Where two rows fit, the upper holds.

**A press** is handed to `action-guard`'s `pressed` in its own
handler. Where that takes it for no real one, nothing happens and
nothing is said. Otherwise `page-run` is asked at once, with the
product's place and name and the settings. A held Enter is one press:
the button keeps a repeated `keydown` from its default (tried). It
never presses again by itself (L3): each answer but "started" shows
its words (Presentation), and the seller decides.

**A row** is what "Run next 3" starts: three auctions, one after the
other, on one leave for three. It goes on while Whatnot's own screen
shows. It is given to `action-guard`'s `runs` as `row` until it ends.

1. It starts what is next, and waits for its auction to end: `sold`,
   `unsold` or `idle`. A moment of `unread` ends nothing.
2. It pauses for 10 seconds, counted down in the line, by the owner's
   answer, so that the seller can take up the next watch.
3. It starts what is next then, with the settings as they are then.

| While a row goes on | The row |
|---|---|
| the third one's auction is seen to run | is done |
| the pause ends, and no product waits that it does not pass over | ends, and says after how many |

| "Stop after this one", while one starts or is on sale | ends there. That auction goes on |
| the same button in the pause, where it reads "Stop here" | ends at once, and nothing more starts |
| "Stop everything" | ends at once. An auction that runs goes on |
| `page-run` answers `busy` or `unknown` for the second or the third: nothing was done, and the leave still holds | asks again each second, for 20 seconds, then halts |
| `page-run` answers any other reason, or any at all for the first, whose leave is then over | halts |
| an auction is told that the row did not start | halts |
| `health` names the auction as off, by which the row knows an end | halts. Another tab open, or the line-up or starting an auction off, halts it only where still so when the next is to start |
| the page is loaded again, or left | is gone. Nothing goes on by itself after |

To halt is to end with a fault that names the product. The button that
becomes the stop takes no press for its first second, so that a double
click on "Run next 3" does not stop the row it began.

**What goes wrong** is a fault in `screen`'s notice, in sight on
Whatnot's own screen too. One shows at a time. It goes at the next
real press of either button, and when an auction is next told to
start.

**When its life ends** the place is empty, the row is over, and
nothing of the module's is set.

**What it leaves to others.**

- Pressing Whatnot's buttons, looking again right before the last
  press, and seeing that it began: `page-run`. One at a time, a real
  press, the stop: `action-guard`. Its button: `stop-all`. Until
  that is built, a row on the built helper halts at its second product,
  as `unknown` (`docs/QUEUE.md`).
- The figures of what is on sale: `status-block`. The next item's
  weight: `weight`. Keys: `shortcuts`.

## 3. Interface

Its face is `src/run-sheet/index.ts`, which slice 2 writes, and the
build links the names here to their source.

```ts
const runSheet: PagePart   // its line in shell's list of the page's parts, after screen

// e2e/run-sheet/hands.ts: for any module's end-to-end test.
function nextProduct(page: Page): Locator   // the next product's name
function runNext(page: Page): Locator       // the button
function runThree(page: Page): Locator      // from slice 3: the button beneath, whatever it reads
function changeSettings(page: Page, settings: Settings): Promise<void>   // the fields opened, filled in and closed
```

- `PagePart` is `shell`'s; `Page` and `Locator` are Playwright's.
  The hands hold this module's words for other modules' tests.
- `changeSettings` does as a seller does: it opens the fields, types or
  picks each setting that it was given, leaves the field, and closes
  them. One not given stays as it was. `Settings` is `page-run`'s. It
  takes no value that a field cannot.
- It depends on faces alone: `read` of `page-lineup` and of
  `page-auction`, `starter` and `Settings` of `page-run`, `pressed` and
  `runs` of `action-guard`, `health`, `fill` and `notice`, `askRead` and
  `askSave`.
- It grows at two seams, each added to the face by a look once its user
  is designed: for `weight`, a listener told what is next; for
  `shortcuts`, a way to hand in a real key's event as a press of either.
- A unit test calls the part with a life of `lifecycle`'s, on the real
  `screen`, started as [its doc](screen.md#3-interface) has it, and the
  real `action-guard`, with that doc's stand-in for a real press. The
  two `read`s, `starter`, `health` and `ask` are stand-ins.

## Data and state

One item of [store](store.md#2-behaviour), added to its list, and to
the two kinds in `types`, in slice 2: `run-sheet.settings`, version 1,
open, saved by `page`. Its value is
`{ bid: number | null, seconds: number | null, late: number | null,
sudden: boolean | null }`, with `null` for empty; its start is four
times `null`. Its check takes a bid in the range that Presentation
names, and of the two times those in its lists, in seconds. No
product, price made or viewer is in it (D3).
The row, what it passes over and what the line says are held in the page
alone.

## Presentation

Every word of the module's own. The owner's answer to the first open
question settled them, but for those that Decisions logs. `Seiko 5` is
a product's name; in the line and in a fault it is cut after 60
characters, with `…`.

| Where | Reads |
|---|---|
| above the name | `Next`; while that product is itself on sale, `On sale, may run again` |
| the name | `Seiko 5`, two lines at most, the rest cut with `…`; with none waiting, `No product is waiting.`, or `No other product is waiting.` where a row passes over all that do; with another tab open, `Not in sight now.`; while the line-up was not told or is off, nothing |
| the settings | `Starts at $1 · 30 s · late bids back to 10 s · Sudden Death off`. An empty one is left out, and after the others stands `the rest as listed`. With all four empty: `All settings as listed`. A longer time reads `1 min 30 s` |
| the buttons | `Run next`; `Run next 3`, which reads `Stop after this one` in a row until its last product starts, and `Stop here` in the pause |
| the products after the next | `Then: Citizen NY0040`, one line each, two at most |
| the button for the fields | `Change settings`; while they are open, `Close settings` |
| the fields | `Starting bid`: typed, showing `As listed` while empty. The others are lists with `As listed` first: `Seconds` and `Late bids back to` with the times on Whatnot's own buttons, as they read there (`30 sec`, `1 min 30 sec`), from [page-run's second question](page-run.md#7-open-questions); `Sudden Death` with `On`, `Off` |
| under the bid, where it cannot take what was typed | `A whole number from 1 to 99999, or empty.` |

The dollar sign is the owner's answer: a show in other money would read
a wrong one (`docs/QUEUE.md`).

The line under the buttons:

| When | Reads |
|---|---|
| waiting | `Waiting for Whatnot's page.` |
| off | `Off for now. Start auctions on Whatnot's own screen.` |
| out of sight | `Open the "Auction" tab on Whatnot's own screen.` |
| starting | `Starting: Seiko 5` |
| on sale | `On sale now: Seiko 5`; in a row, `2 of 3 on sale now: Seiko 5` |
| on sale, after "Stop after this one" | `Stopping after this one: Seiko 5` |
| the pause | `Next in 8 s: Seiko 5`; with none in sight, `Next in 8 s.`, and with another tab open after it `Open the "Auction" tab on Whatnot's own screen.` |
| a row that asks again | `Waiting to start: Seiko 5` |
| a row is over, until the next press or the next auction | `Done: 3 of 3.`, `Stopped after 1 of 3.`, or `Ended after 2 of 3: no other product is waiting.` One halted, or ended by "Stop everything", reads as stopped too; with none started, nothing |

The faults, in the notice. In a row each begins with
`Stopped at Seiko 5, 2 of 3. `, the product that did not start or, for
the last two rows and a pause that ends with none in sight, the one last
on sale, with its own number:

| Reason | Reads |
|---|---|
| `running` | `Not started: an auction is running.` |
| `unread` | `Not started: the helper cannot tell whether an auction is running. Look at Whatnot's own screen.` |
| `off`, `missing` | `Not started: the helper cannot find what it needs on Whatnot's page. Start it on Whatnot's own screen.` |
| `moved` | `Not started: your line-up has changed. Look at what is next, then press again.` |
| `away` | `Not started: your products are out of sight. Open the "Auction" tab on Whatnot's own screen, then press again.` |
| `open` | `Not started: a menu or a form is open on Whatnot's own screen. Close it there, then press again.` |
| `setting` | `Not started: Whatnot's form did not take the starting bid. Change it here or leave it empty, then press again.` For the lists: `the seconds`, `the time for late bids` or `Sudden Death`, and `Change it here or pick "As listed", then press again.` |
| `busy`, `unknown` | `Not started: the helper is not ready to start one yet. Press again in a moment.` |
| `stopped` | `Not started: you pressed "Stop everything".` |
| `slow`, `broke`, `spent`, `gone` | `Not started: it did not work this time. Press again, or start it on Whatnot's own screen.` |
| `notConfirmed` | `Seiko 5 may have started, but the helper did not see it. Look at Whatnot's own screen before you press again.` |
| `other` | `An auction started, but not one of Seiko 5. Look at Whatnot's own screen.` |
| in a row alone: an auction that the row did not start | `Another auction was started.` |
| in a row alone: the auction is off | `The helper cannot see when an auction ends.` |

Two more are about the settings. From a save that failed until
the next one: `Not kept: the helper could not save these settings.
They hold until this page is loaded again.` From a first read that
failed until a setting is changed: `Your last settings could not be
read. Products run as they are listed until you change the settings.`

"Run next" is the biggest thing on the actions' side (D8): as wide as
the place, 28 px text, and 28 in 100 of the place's height, but 64 px
at least. "Run next 3" is 56 px high, each other control 40. Text is 16
px at least, light on dark, in the shared look, and the name is 22. In a
place 346 by 758, that of a normal window on a 1920 by 1080 monitor, all
is in sight with the fields open. In the smallest,
157 by 288, "Run next" is whole in sight under the name and the
settings, each cut at two lines, and the place scrolls for the rest;
so too with a fault of two lines in the notice, in a place 232 high
(tried). The line is said to a screen reader, but not each second of the
pause.

## 4. Acceptance

Proved by unit tests in `src/run-sheet/`, in jsdom under the fake
clock, with the stand-ins of Interface, and end to end in
`e2e/run-sheet/`, in a window 1920 by 950, on the fake drawn from the
project's own make. Those tests go through `shell`'s `loaded`. Those
of a row start `screen` and this part from a bundle in a world of its
own, as [screen's](screen.md#4-acceptance) do, which answers each ask
itself and tells `action-guard` that no stop holds, as `stop-all` will.
The end-to-end tests go by the hands of Interface. They press a button
that is off with the mouse, at its middle: Playwright's own click waits
until it is on ([try-run-next](try-run-next.md#2-behaviour)). The guard
keeps its lane for a second after a start's last press, so no test has
"Run next" start a second auction outside a row: it would be `busy` now
and then. A row asks again, and its tests wait for the start.
The build names each test's file. Lines 3 and 5 are slice 3's, with
"Run next 3" itself; all others are slice 2's. `shots.spec.ts` saves a
picture of the sheet ready, on sale, with the fields open, with no
product and, from slice 3, in a row's pause.

1. "Run next" starts the top product with the last-used settings, in one press. With three products told, `idle` and settings held, one real click calls `start` once, within the click, with place 0, the first name and those settings; so do Enter and Space. An empty setting is not among them, and nor is the late bid's with Sudden Death on. End to end, on the built helper: after one click the fake's `starts` holds one start, of the first product, with the settings set in the sheet, and the line reads `On sale now:` with its name. Proved by a test of each.
2. While one runs, the button cannot start another. In each state of Behaviour's table where a button is off, a real click, Enter and Space call `start` never, and the button says that it is off and keeps the focus.  A script's `click()` starts nothing in any state, in silence. End to end, on the built helper: a double click, and Enter held for ten repeats, leave one start in `starts`; a press while the show's own auction runs, and a script's `click()` while nothing does, leave none. Proved by a test of each.
3. "Run next 3" runs three, one after the other, and "Stop after this one" ends the row. After one press and an answer, `start` is not called again while `selling` or `unread` stands, nor within 10 seconds of `sold`, `unsold` or `idle`; then it is, with the product that is next then and the settings as they are then; and after the third never, in a further hour of the clock. A press of "Run next" in the pause starts the next at once, and that one alone. "Stop after this one", while one starts and while it is on sale, and "Stop here" in the pause: `start` is not called again. In its first second the stop takes no press. With two products waiting, both sold out or both unsold, the row ends as the second pause does, and says so; with one that stays in the list and sells each time, it is started three times; with the first unsold and the second sold and still there, the second is started twice, and the first is next once the row is over; so too where both have one name, the second by its own place. With `null`, an empty list or the line-up off in the pause, "Run next" is off and the line says so; told products again before it ends, the row goes on. `action-guard`'s `stop` names `row` while one goes on, ends it, and names none after. The line and the button read as Presentation has it at each step. End to end, where the pause runs on the browser's own clock and the test ends it by a press of "Run next": three starts in `starts`, each begun after the last one's end; and with the stop pressed in the first, one start. Proved by a test of each.
4. Changed settings are the last-used ones from then on, and after a restart. A field left, or Enter in it, saves the whole item once and changes the settings line; a value half typed, or a list gone through by the arrow keys, does neither until left. The two lists of times hold what Presentation has, handed on in seconds, 90 for `1 min 30 sec`. A click on "Run next" straight from a field starts with what was typed. With each value that the bid cannot take, its words stand under it, nothing is saved, and neither button starts anything until it is put right or the fields are closed. The settings line reads as Presentation has it with none, some and all of the four empty. Where the read gives `failed`, `denied` or `unanswered`, all four are empty and the fault shows; until it is answered, both buttons and "Change settings" are off. Where a save fails, the settings hold and the fault shows until the next save. End to end, on the built helper: four settings put in by `changeSettings`, and then one of them alone, show after a reload and after `again`, and the next start has them. Proved by a test of each.
5. A row that is not confirmed stops, and says which product it stopped at. With the second start answered `notConfirmed`: `start` is not called again in an hour of the clock, and the notice reads as Presentation has it, with the second product's name and `2 of 3`. The same with each other reason. With `busy` or `unknown` for the first product it halts at once; for the second it asks again each second, goes on once that started, and halts after 20 seconds. With an auction told that it did not start, on sale and in the pause, and with `health` telling the auction off, it halts; with the line-up off, or another tab open, in mid-auction and back before the pause ends, it goes on; still so at its end, it halts with the words of `off` or `away`, the name of the one last on sale and `1 of 3`, and `start` is not called. End to end, with the pause ended in the same way: with the fake's form told, once the first runs, to take no bid, `starts` holds one start, and the notice names the second product and the starting bid. Proved by a test of each.
6. It shows what is next, and what runs is what it shows. Of three products the first is next and the two others stand under `Then`. At `selling` of the first it stays, under `On sale, may run again`;  at `unsold`, `idle`, and `sold` with it still in the list, it stands under `Next`, and a press starts it again; once it has left the list, the second is next. With the third on sale, started by another hand, the first is next, under `Next`.  A product moved to the first place is next. A name that would be markup shows as its own characters. End to end: after the standard show's second product ended unsold, it is next still, and a press starts it. Proved by a test of each.
7. When a start fails, it says what happened and what to do. With `start` answering each reason in turn, the notice holds the words of Presentation's table, to the letter, as a fault, one at a time. The fault goes at the next real press and at the next `selling`, and not at a press while the button is off. A name of 61 characters is cut. After each, `start` was called once, also after an hour of the clock. Proved by a test of each.
8. When it cannot tell, it starts nothing and says so. Before the settings, the line-up and the auction have each been told, and at `unread`: `Waiting for Whatnot's page.`, and both buttons off. With `health` naming each of the three parts, also with `unread` standing or the line-up never told: the words for off; once it names none, ready again. With an empty line-up: `No product is waiting.` With `null`: `Not in sight now.`, the line's words for it, and both buttons off, from the start and later; told the products again, ready. End to end: after the fake's `remove` of the line-up and five seconds the sheet is off, and after `restore` it is ready. Proved by a test of each.
9. It has its place, "Run next" is in sight in every window, and it is worked by keyboard alone (D18). In windows 1920 by 950, 1280 by 590 and 900 by 480 the sheet lies inside the place `run` with nothing to scroll sideways, and "Run next" is whole in sight and is the largest control on the actions' side. In the first, all is in sight with the fields open. With the longest fault in the notice, "Run next" is still whole in sight in each. It has the same box with a name of one word and of 300 characters, with the line empty and full, and with the fields open and closed. Tab reaches each control in the order of the sheet, each with the ring. The accessibility check finds nothing in each of the pictures' states. Where `fill` answers `taken` or `none`, nothing is read, asked or started. `pnpm -s rules` holds the px. Proved by a test of each.
10. It leaves with its life, and leaves nothing. After the life has ended, in a row's pause too: the place is empty and can be filled anew, `start` is not called again, no fault of its own stands in the notice, and no timer is set. End to end, on the built helper: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the sheet stands once. Proved by a test of each.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
or, the last five, by the look of 2026-12-24, and can be undone later.
What the open questions ask is not among them.

| Decision | Why | What else was considered |
|---|---|---|
| The last settings are those set in the sheet, each a value or empty, and all are empty at first. Taken, for review. | The first press ever starts nothing with a figure that nobody chose. | Reading them off Whatnot's form: one product's own price would go to the next. Built-in figures. |
| A setting counts once its field is left. Taken, for review. | A row may start a product in mid-typing, with `1` on the way to `15`. | A Save button: a press more, and one to forget (D1). |
| A value that a field cannot take holds both buttons back. Taken, for review. | The old one would start an auction not asked for (D16). | Taking the old one in silence. |
| A row knows an auction's end by `page-auction` alone, and halts when that part is off. The two other parts are asked at the next start. Taken, for review. | Without the auction the row is blind (D16); the others may be back. | A halt at any part's loss: a redraw of Whatnot's would end a good row. |
| A row asks again only at `busy` and `unknown`, once a second for 20 seconds. Taken, for review. | Nothing was done, and the leave stands. The longest action takes 15 seconds. | A halt at once: a givvy just started would end it. |
| "Run next" in a row's pause starts the next at once, and the row goes on. Taken, for review. | The seller need not wait (D1). | The button off for the pause. |
| The stop is the button that started the row, which takes no press for its first second. Taken, for review. | It is where the hand is. | A button of its own, mostly off. |
| A failed start is said in `screen`'s notice, and the state in the sheet. Taken, for review. | A row may halt while the sheet is out of sight (D10). | Both in the sheet. |
| "Change settings" is off until the last settings are read. Taken, for review, by the look after `try-run-next` 1. | A later answer would go over what was typed. | The answer dropped where one was changed: three would be lost. |
| A button that is off keeps the focus, and says that it is off. Taken, for review. | Tried: one disabled outright lost it (D18). | Disabling it outright. |
| The fields open below the buttons, and what is above them has a fixed height. Taken, for review. | Tried: with the fields above, "Run next" moved 152 px. | The fields beside the settings line. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses. Taken, for review. | [action-guard](action-guard.md#4-acceptance) asks for it. | Unit tests alone. |
| A product's turn is told by what was on sale, and it is passed over until all had theirs. Superseded by the next, on 2026-12-24. | An unsold one stays on top of the list. | |
| Next is the top of Whatnot's list, whatever ran last. Taken, for review. | The owner's two answers come to that: the list drops what is sold out. | The one that ran last, though the seller started it from further down. |
| A row passes over what did not sell in it, `idle` among it. Taken, for review. | The owner's answer has it go on to the one after. | `unsold` alone: one with an end that was missed might run three times. |
| The first product stays in sight while it is on sale, under `On sale, may run again`. Taken, for review. | Whether it comes again hangs on how it ends. | The one after it, as `Next`: wrong where more are left or nobody bids. |
| The two times are picked from Whatnot's own, and count once the field is left, as the bid does. Taken, for review. | Whatnot's form has a button for these alone. Tried: a closed list changed at each arrow key, which a row could start with. | Typed seconds, refused at the start. |
| With another tab open the words are `Not in sight now.`, `Open the "Auction" tab on Whatnot's own screen.` and the fault of `away`; a list that did not take has `pick "As listed"`. Taken, for review. | Each says what to do. | The words for off: nothing is wrong. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D16, D1, D8, D10, D15,
  D18. [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L3, L5.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, the notice, `shots.spec.ts`.
- [page-run.md](page-run.md): `starter`, the four settings, each
  reason, Whatnot's own times in its second open question.
  [action-guard.md](action-guard.md): a leave for three, `runs`, "How
  it ends", "The stop", how a unit test makes a real press.
- [page-lineup.md](page-lineup.md): what is told of the list, and
  when, and "The tabs".
  [page-auction.md](page-auction.md): the five states.
  [page-health.md](page-health.md): `health` and the parts' names.
- [screen.md](screen.md): the place `run`, `fill` with styles,
  `notice`, the shared look, how a test starts it.
- [store.md](store.md): an item's line, `askRead`, `askSave`.
  [types.md](types.md): the two kinds. [shell.md](shell.md): the list
  of the page's parts, `loaded` and its `make`.
  [lifecycle.md](lifecycle.md): `listen`, `after`, `every`.
- [fake-whatnot.md](fake-whatnot.md): "Starting an auction", `starts`
  and `starting`, the standard show.
  [fake-from-capture.md](fake-from-capture.md): the make.

- [stop-all.md](stop-all.md), which ends a row;
  [try-run-next.md](try-run-next.md), which uses the hands;
  [weight.md](weight.md) and [shortcuts.md](shortcuts.md), the users of
  the two seams.
- [idea.md](../sources/idea.md): the owner's words.

## 7. Open questions

### Is this the right look for "Run next", and are these the right words? From the top: "Next" and the product's name; under it your settings, as "Starts at 1 · 30 s · late bids back to 10 s · Sudden Death off"; then the big button "Run next", and under it a smaller one, "Run next 3". Under the buttons one line says what goes on, as "On sale now: Seiko 5", "Next in 8 s: Seiko 5" or "Done: 3 of 3." Then the two products after the next, and a button "Change settings", which opens four boxes: "Starting bid", "Seconds", "Late bids back to" and "Sudden Death". An empty box means "As listed". While three are running, "Run next 3" reads "Stop after this one", and between two of them "Stop here". When a start fails, a red line across the top says what happened and what to do, as "Not started: an auction is running." or "Seiko 5 may have started, but the helper did not see it. Look at Whatnot's own screen before you press again."

Decided: Yes, but with a dollar sign, as "Starts at $1", by the owner,
  23 December 2026.

Every other line, one for each thing that can go wrong, is under
"Presentation".

- Yes, this look and these words (recommended): the product and the
  settings stand right above the button, so one glance tells what a
  press will do. The buttons stay where they are, but for
  the height of a red line while one shows, and that line also says
  what to do next.
- Yes, but without the two products after the next: less to read. You
  then see what "Run next 3" will run only one at a time.
- Yes, but with a dollar sign, as "Starts at $1": plainer for you. A
  seller whose show is in other money would read a wrong sign, until
  the helper learns to tell.
- Other words, or another look: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Which of your last settings should "Run next" use in place of what the product's own listing has? You set them once in the helper, and they hold for every product until you change them, also after a restart. What you set on Whatnot's own screen the helper does not see.

Decided: All that you have filled in, the starting bid too, by the
  owner, 23 December 2026.

- All that you have filled in, the starting bid too (recommended): a
  box you leave empty stays as each product is listed, and at first
  all are empty. So you choose: fill in 1 and every product starts at
  1, or leave the starting bid empty and each starts at its own price.
  The settings line always shows which. Take care with a filled-in
  starting bid: an expensive watch starts at it too, and by Whatnot's
  help pages a bid made before the show is dropped where the start is
  set above it.
- All but the starting bid: each product always starts at the price in
  its listing, and there is no box for it. No watch can start too low
  by a forgotten setting, and to start one at another price you change
  its listing.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When three products run one after the other, how long should the helper wait between them? The time counts from the end of one auction to the start of the next. You see the seconds count down, a press of "Run next" starts the next one at once, and "Stop here" ends it.

Decided: 10 seconds, by the owner, 23 December 2026.

- 10 seconds (recommended): time to put one watch down and take up the
  next. Whatnot's own word of who won has a moment to show.
- 5 seconds: quicker, if the watches lie ready.
- 30 seconds: time to say something about the next watch before its
  auction starts. If you are ready sooner, one press starts it.
- Another time: answer with the number of seconds.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### When nobody bids on a product, what should "Run next" run after it? On Whatnot such a product stays on top of your list.

Decided: The same one again, by the owner, 23 December 2026.

- The one after it (recommended): the show moves on, and the product
  stays in your list. When all the others have had their turn, it
  comes up again. To run it again sooner, move it in your list on
  Whatnot's own screen, or start it there. After you reload the page
  the helper no longer knows, and shows the top one.
- The same one again: "Run next" always runs the top of your list. To
  go on, you move the product or take it out on Whatnot's own screen.
  "Run next 3" would still go on to the one after, or it would run one
  product three times.
- The one after it, with a button "Run again" for the one that nobody
  bid on: one press more to choose from, and one button more on the
  screen.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of run-sheet, and the look after `try-run-next` 1
(2026-12-23).** Tried in Chromium 159, on a throwaway sheet in the shadow
root of a lifted dialog:
in each place that Presentation names "Run next" was whole in sight, 146
px down, and stood still as the fields opened. 

**The look after those of `page-lineup`, `page-auction` and `page-run`
(2026-12-24),** the first with the owner's answers worked in, among them
that of 24 December: after a sale the same product again while more of
it are left. For `try-run-next`: while `A` runs `nextProduct` reads `A`,
and `B` once it sold; after `B` ended with no bid `B` is next again.
Tried in Chromium 159: the lists, and that the new lines are two high at
most at 313 px. Not tried: the rest.

affects: try-run-next
