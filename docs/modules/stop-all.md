---
module: stop-all
state: approved
approved: 2026-12-23
kind: feature
phase: 3
order: 8
depends: [types, lifecycle, shell, store, action-guard, screen, run-sheet, fake-whatnot, fake-from-capture]
files: [src/stop-all/**, e2e/stop-all/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/stop-all/ && pnpm -s e2e e2e/stop-all/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of stop-all", size: S, state: landed}
  - {id: 2, kind: build, title: "the button, and the stop that holds", size: S, state: todo}
---

# stop-all: the Stop everything button

## 1. Purpose

One always-visible button that stops everything the helper is doing or would do on its own: a row of runs, and later every loop and timed job (D16). It holds after a reload, until the seller starts things again. It does not end the show or the auction that is running.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills `screen`'s place `stop`, in the corner box that shows on both
screens. The stopping itself is `action-guard`'s
([The stop](action-guard.md#2-behaviour)): this module is its button,
its key, its words, and what keeps it over a reload. It never touches
Whatnot's page, and uses no AI (D4). "Tried" in this doc means on
Chromium 159, on a page made for it, before the module was written
(Built).

**At its start** it asks `store` whether a stop holds, asks `screen`
for the place, and listens for the key, all with the life that `shell`
gave it. Answered `taken` or `none` for the place, it draws no button;
the key and the rest work all the same.

| `store` answers | `action-guard` is told | So |
|---|---|---|
| no stop holds | `known(false)` | rows and timed jobs may go on by themselves |
| a stop holds | `known(true)` | timed jobs stay stopped. The seller's presses work, a row among them |
| with a reason, whichever | `known(true)` | the same: what cannot be told is taken as stopped |

Until the answer, `action-guard` lets a real press alone start
anything. A stop pressed before the answer stands, whatever it says.

**A press** is a click on the button, Enter or Space on it, or the key,
which is heard on both screens, also while the seller types in a box
and while a dialog lies over the screen (tried). The key types nothing
and moves no focus. No listener of Whatnot's page hears it but one set
at the window, to hear keys first, before the helper started
([screen](screen.md#2-behaviour)). Together with Ctrl,
Alt, Shift or the Windows key it is not this module's. The repeats of a
held key are no presses, on the button neither. Any other press counts,
one that a script made too: a stop starts nothing, so it needs no
proof of a person.

Within the press, in this order:

1. `action-guard`'s `stop` is called. Every row and loop has ended, and
   every action that has not made its last press, before the press is
   over. Nothing is waited for or asked first.
2. The notice says what was stopped.
3. `store` is asked to keep that a stop holds.

The button is never off and never turns into another one: a second
press stops again, and never starts anything.

**What it says** is one line of news in `screen`'s notice, on either
screen, for 10 seconds (Presentation). It names each thing that went on
by itself, once. Where nothing did, it says that nothing starts by
itself now. That is true as well where the stop caught a single "Run
next" or a chat line before its last press, which `action-guard` does
not name to this module: the feature that was pressed says so. A press that stops nothing
while a line that names something still shows leaves that line and its
time as they are, so that a double click does not wipe out the answer.
Any other press puts its own line in the place of the last.

**It holds** until the seller starts something that goes on by itself
again. The third open question asks the owner how.

| The seller | The stop |
|---|---|
| reloads the page, restarts the browser, or goes to another show | holds |
| presses "Run next" or "Run next 3" | holds, and what was pressed runs: that press is their word for it alone |
| turns a loop or a timed job on, from phase 6 | is over: that feature calls `startAgain` with the press |

`startAgain` lifts the stop on a real press alone, and has `store` keep
that none holds. It starts nothing itself. So that it does not set
going what the seller did not turn on, a stop leaves each loop and
timed job turned off, which is the part of the feature whose it is
("What it leaves to others").

**What is kept** goes to `store` one save at a time, in the order of the
presses, so that the last press is what the next reload finds. Where
keeping a stop fails, the stop holds in this page, and a fault says so
until the next press of the button or a `startAgain`. Where keeping a
`startAgain` fails nothing is said: after a reload timed jobs are then
stopped, which is the safe side.

**When its life ends** the place is empty, its lines are gone, and the
key does nothing. The stop itself is `action-guard`'s, and outlasts a
move of Whatnot's page.

**What it leaves to others.**

- An auction, a givvy or a line whose last press was made goes on, and
  is watched to its end: `action-guard`. Ending an auction or the show:
  Whatnot's own screen (D10).
- What only shows or keeps goes on: the quiet chat, the show log.
  Labels go on printing, by a switch of their own (D22).
- Saying in its own place that it was stopped: each feature, as
  `run-sheet` does.
- From phase 6: turning itself off within its `end`, and staying off
  after a reload: each loop and timed job. Clearing the jobs in the
  background part: `schedules`. Both are lines in `docs/QUEUE.md`.
- A second tab with a show has a guard of its own: a row that goes on
  there is not stopped from here, and that tab finds the stop at its
  next reload. Word of a change needs `store`'s tell (`docs/QUEUE.md`).
- The key while another program is in front, as OBS: Chrome then hands
  it to no page. Another key: `shortcuts`.

## 3. Interface

Its face is `src/stop-all/index.ts`, which slice 2 writes, and the
build links the names here to their source.

```ts
const stopAll: PagePart   // its line in shell's list of the page's parts, after screen
function startAgain(event: Event): Result<null, NotPressed>   // for a feature that goes on by a timer, in the handler of the press that turns it on

// e2e/stop-all/hands.ts: for any module's end-to-end test.
function stopEverything(page: Page): Locator   // the button, on whichever screen shows
```

- `PagePart` is `shell`'s, `Result` is `types`', `NotPressed` is
  `action-guard`'s; `Page` and `Locator` are Playwright's. The hand
  holds this module's words for other modules' tests, as
  `try-run-next`.
- It depends on faces alone: `stop`, `known`, `go` and `Running` of
  `action-guard`; `fill` and `notice`; `askRead` and `askSave`. It
  knows no feature that it stops.
- It grows by one entry in a list: the words for each name of
  `Running`. What makes the line is handed that list and the names, so
  that a test can give it two before there are two. A module that brings a loop adds the name in
  `action-guard`, and the type check then asks for its words here.
- For `shortcuts` it names a seam and exports nothing yet: a way to
  press the button from another key. A look adds it once that module is
  designed.
- A unit test calls the part with a life of `lifecycle`'s, after the
  real `screen` is started as [its doc](screen.md#3-interface) has it,
  on the real `action-guard`, with that doc's stand-in for a real press
  and a stand-in for `ask`.

## Data and state

One item of [store](store.md#2-behaviour), added to its list, and to
the two kinds in `types`, in slice 2: `stop-all.held`, version 1, open,
saved by `page`. Its value is `true` while a stop holds and `false`
otherwise, and its start is `false`. Nothing of a show or a viewer is
in it (D3). What was stopped is held in the page alone, for as long as
its line shows.

## Presentation

Every word of the module's own. The first open question asks whether
they are right, the second which key.

| Where | Reads |
|---|---|
| the button | `Stop everything (F8)` |
| the notice, as news for 10 seconds, when something went on by itself | `Stopped: Run next 3. An auction that is running goes on.` |
| the same, when nothing went on by itself | `Stopped. Nothing starts by itself now. An auction that is running goes on.` |
| the notice, as a fault, from a stop that could not be kept | `Stopped, but the helper could not save that. After you load this page again, look whether anything has started by itself.` |

`Run next 3` is the word for `row`, and is `run-sheet`'s button's: it
follows the owner's answer to
[run-sheet's first question](run-sheet.md#7-open-questions), and slice
2 looks there before it builds. With more than one, a comma stands
between them. The words are true whether or not an auction runs, which
this module does not know.

The button is white on dark red, the one filled button of the box, 40
px high, its text 16 px and bold, with the shared focus ring. It stands
at the very corner, in the lowest row and first from the left, on both
screens and in every window, so the hand always finds it in one spot.
Capture is next to it, then the switch, then `Swap sides`; what does
not fit goes to a row above. The box is `screen`'s, and its look sets
that order (Built). A line in the notice moves other things and never
the button.

## 4. Acceptance

Proved by unit tests in `src/stop-all/`, in jsdom under the fake clock,
with the stand-ins of Interface, and end to end in `e2e/stop-all/`, on
the built helper through `shell`'s `loaded`, on the fake drawn from the
project's own make, in a window 1920 by 950 where a line names no
other. The build names each test's file. Slice 2 is built once
`action-guard` 2, `screen` 3 with the box's new order and `run-sheet` 3
have landed: handed the slice before that, a helper reports it blocked.
It writes the hand, and this module's own end-to-end tests find the
button by it. `shots.spec.ts` saves a picture of the button on each
screen, with the focus on it, and with each of the three lines.

1. One press stops every row and every timed job, at once. With two things that go on by `runs`, an action of a press that is getting ready and a post of a timer that waits for its gap: by the end of the press's own event both `end`s have been called once, and neither action makes its press; both answer `stopped`. So with a click, Enter and Space on the button, and with the key: the focus on nothing, in a box of the helper's and in a box of the page's. An action past its last press still gets its answer. A timer's action asked for later is `stopped`; one of a real press starts, and a row pressed then goes on to its third. A key held for ten repeats, and Enter held on the button, stop once. The key with Ctrl, Alt or Shift does nothing. End to end: with "Run next 3" pressed and its first auction running, one press ends the row, the line names it, the auction goes on, and `starts` holds one start at the end of the test. Without the stop, the same row starts its second product, where the test ends the pause by a press of "Run next". Proved by a test of each.
2. After a reload, and after the browser restarts, everything is still stopped. With `store` answering that a stop holds, the module loaded anew: a timer's action is `stopped`, and a real press and a row of three start. Answering that none holds: a timer's action starts. Before the answer: a timer's action is `unknown`. With each of `failed`, `denied`, `refused` and `unanswered`: as when a stop holds, with no line. A stop pressed before the answer holds whatever the answer. Three quick presses, a stop, a `startAgain` and a stop, are kept in that order, each save sent after the last was answered. Where the save of a stop fails, all of line 1 holds and the fault shows, to the letter, until the next press or `startAgain`; where that of a `startAgain` fails, no line shows. End to end: after one press `stop-all.held`, read in the background part, is `true`, and is so after a reload and after `again`. That a held stop then keeps a timed job back is the unit tests' to show, as nothing goes by a timer before phase 6. Proved by a test of each.
3. It is on screen at all times, and has a key. In windows 1920 by 950, 1280 by 720, 1280 by 590 and 900 by 480, on the helper's screen and on Whatnot's own: the button is whole in sight, nothing lies over it at its middle and its four corners, and its box is the same on both screens and with a line in the notice, within a pixel. In the first, so too with the video dragged as far to the left as it goes. In a smaller window the screen scrolls, and the key works without. The key stops from each screen, also with the cursor in the fake's chat box, where nothing is typed, and a listener that the test set on the page's document hears no F8. Tab reaches the button on both screens, with the ring, and the accessibility check finds nothing in the place (D18). Where `fill` answers `taken` or `none`, the key stops, and `known` is told as ever. `pnpm -s rules` holds the px. Proved by a test of each.
4. It says what it stopped. With a row going on: the first line of Presentation, to the letter, as news. With a list of words of the test's own and two names: both words, with a comma; with one name twice, its word once. With nothing: the second line, and so too with a single action that was getting ready, which answers `stopped`. Each goes after 10 seconds, and not before. A second press within that time that stops nothing leaves the first line, which goes at its own time; one that stops something puts its line there; one after a line that named nothing starts that line's time anew. One line of news at most shows. Proved by a test of each.
5. Only the seller lifts the stop. `startAgain` with a real click and with a real `keydown`: a timer's action then starts, and `false` is kept. With a script's `click()` and with a held key's repeat: `notPressed`, nothing is kept, and a timer's action is still `stopped`. It calls no `end` and starts nothing. No press of the button, however many, lets a timer's action start. Proved by a test of each.
6. It leaves with its life, and leaves nothing. After the life has ended the place is empty and can be filled anew, no line of its own stands in the notice, the key stops nothing and reaches the page, and no timer is set; a stop pressed before still holds. An answer of `store` that comes after the end throws nothing. End to end: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the button stands once. Proved by a test of each.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. The words, the key, the button's place and how
things start again are not among them: those are the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| The stop comes first and in the press itself; the words and the saving come after. Taken, for review. | "At once" (D16). A slow or failing `store` must not hold a stop back. | Saving first: a stop that waits for the background part to wake (L2). |
| Any press stops, one that a script made too. Taken, for review. | A stop starts nothing, and the worst that a made-up one does is to end a row. | Real presses alone, as for what starts something: one more way for a stop to fail. |
| What `store` cannot tell counts as stopped, and no line says so. Taken, for review. | Timed jobs then do not start by a fault (D16), and the seller's own presses work. In phase 3 nothing goes by a timer, so a line would alarm for nothing. Later the feature that is answered `stopped` says so. | Taking it as not stopped: a loop that was stopped may start again. |
| The button stays one and the same while a stop holds, and no sign says that it holds. Taken, for review. | A second press in a hurry must never lift what the first one stopped. A row needs no lifting, and a loop shows by its own switch that it is off. | A button that turns into "Start again": a double click undoes the stop. A lasting "Stopped" sign: in phase 3 it would stand for ever, with nothing to start again. |
| What it stopped is said in `screen`'s notice for 10 seconds, as Capture's line is. Taken, for review. | It is in sight on both screens, and is read to a screen reader. The video is a little smaller for as long. | On the button: no room for it. A line that stays until the next press: the video stays smaller. |
| A press that stops nothing leaves a line that names something. Taken, for review. | The second click of a double click would else wipe out what the first one stopped. | No press for a second after the first: a stop that does nothing. |
| `held` is one yes or no, saved by the page's script. Taken, for review. | That is all that `known` asks for. Each loop keeps its own switch. | A list of what was stopped, to start it all again: see the third open question. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses, `run-sheet` for the tests alone. Taken, for review. | Its place in each window is Chromium's to show. That a row goes past its first product on the built helper waits for this module's `known` ([run-sheet](run-sheet.md#2-behaviour)), so it is proved here. | Unit tests alone, as the draft had it. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D16 for what the module
  is for; D1, D10, D18, D22. [LESSONS.md, the lessons](../LESSONS.md#the-lessons):
  L2, L3, L14.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, the notice, `shots.spec.ts`.
- [action-guard.md](action-guard.md): "The stop" and its table, `stop`,
  `known`, `go`, `runs`, how a unit test makes a real press.
- [screen.md](screen.md): the box, the place `stop`, `notice`, how a
  key is heard on both screens, how a test starts it.
- [store.md](store.md): an item's line, `askRead`, `askSave`.
  [types.md](types.md): the two kinds. [shell.md](shell.md): the list
  of the page's parts, `loaded`. [lifecycle.md](lifecycle.md): `listen`,
  `after`, `atEnd`.
- [run-sheet.md](run-sheet.md): what a row does at a stop, its words
  for it, its hands. [page-capture.md](page-capture.md): the button
  beside this one, and the pattern of a line that goes after ten
  seconds, in [box.ts](../../src/page-capture/box.ts).
- [fake-whatnot.md](fake-whatnot.md): `starts`, the standard show.
  [fake-from-capture.md](fake-from-capture.md): the make.
- [try-run-next.md](try-run-next.md): the walkthrough that the hand is
  for. [givvy-loop.md](givvy-loop.md), [schedules.md](schedules.md) and
  [shortcuts.md](shortcuts.md): the later users.
- The shelf holds nothing for this module.

## 7. Open questions

### Is this the right "Stop everything" button, and are these the right words? It is a red button, "Stop everything (F8)", at the very bottom left corner, on the helper's screen and on Whatnot's own alike. Beside it come "Capture", then the button that switches screens, then "Swap sides"; in a smaller window some of those move to a row above, but the red one never moves. One press stops all that the helper does by itself. A message then shows for ten seconds: "Stopped: Run next 3. An auction that is running goes on." or, if nothing was running by itself, "Stopped. Nothing starts by itself now. An auction that is running goes on." If the helper could not remember the stop: "Stopped, but the helper could not save that. After you load this page again, look whether anything has started by itself."

Decided: Yes, this button and these words, by the owner, 23 December
  2026.

- Yes, this button and these words (recommended): it is the only red
  button and always in the same spot, so you can hit it without
  looking. The message also tells you that your running auction is
  safe.
- Yes, but a shorter button: "Stop all (F8)". Less to read, and a
  little less plain.
- Yes, but no message when nothing was running: less to read. You then
  cannot tell whether your press was heard.
- Other words, or another place: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Which key should press "Stop everything"? It works on both screens, also while you are typing in a box. It works only while Chrome is the program in front, not while you are clicking in OBS.

Decided: F8, by the owner, 23 December 2026.

- F8 (recommended): Chrome uses it for nothing and it types nothing.
  It is well away from F2, which switches screens, and from F5, which
  reloads the page. If one of your OBS hotkeys is F8, pick another.
- F9: also free in Chrome, and the next key along.
- F4: also free in Chrome, but near F2 and F5, and Alt with F4 closes
  the window.
- Another key: answer in your own words with the key. A key that types
  a letter would not work while you type in a box.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### After "Stop everything", how should things start again? This matters once givvy loops and timed posts are built. "Run next" and "Run next 3" always work at once, whatever you choose here.

Decided: Each one by its own button, by the owner, 23 December 2026.

- Each one by its own button (recommended): the stop turns every loop
  and timed post off, and you turn on again just the ones you want.
  Nothing starts that you did not press.
- All at once, by one more button: "Start again" shows beside "Stop
  everything" while things are stopped, and one press sets going all
  that was on before. Fewer presses, but one button more in the corner,
  and something you had forgotten may start again too.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of stop-all (2026-12-23).** Every section written, from
the designs of `action-guard`, `screen`, `store`, `run-sheet` and
`page-capture`. No code landed. What the doc gives as tried was tried
outside the repository, in Chromium 159 with Playwright's own. F8 was
heard once with the cursor in a box, under a lifted dialog of the
helper's and under one of the page's over it; it typed nothing, and a
listener on the page's document did not hear it. Held, it gave repeats
that are marked as such.

The corner's four buttons, on a throwaway box with 16 px text: in the
order that [screen](screen.md#2-behaviour) has now, with a second row
below the first, they fit one row at 1920 by 950, and in windows 1280
by 720 and smaller this button went to the lower row and Capture stood
in the upper, or, at 900 by 480, the two shared the lower. In the order
`stop`, `tools`, the switch, `Swap sides`, with what does not fit going
above, this button stood 8 px from the corner in all four windows, in a
side 360 wide too, and on Whatnot's own screen; Capture was next to it
and within the lowest tenth of the window, as its own
[line 9](page-capture.md#4-acceptance) asks. The box was 104 px high at
most. So `screen` is asked for that order, and for the second row
above the first. Not tried: the real `screen`, the font of the owner's
own computer, and the parts it stands on, most of which are not built.
Acceptance went from four draft lines to six: the four are lines 1 to
4, made observable.

affects: screen
