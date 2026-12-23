---
module: action-guard
state: approved
approved: 2026-12-23
kind: library
phase: 3
order: 1
depends: [types, lifecycle]
files: [src/action-guard/**, e2e/action-guard/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/action-guard/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of action-guard", size: S, state: landed}
  - {id: 2, kind: build, title: "the guard: one at a time, confirmed, never retried", size: M, state: todo}
---

# action-guard: one action at a time, confirmed

## 1. Purpose

What every action on Whatnot's page passes through (D16, L3): one runs at a time, posts in a row of their own, it runs only on a real press of the seller's or a schedule the seller switched on, it waits to see that Whatnot did it, it is never retried on its own, and it keeps a least gap between posts. It adds no random delay, and does nothing to look human.

## 2. Behaviour

A library in the page's script. The parts that act on Whatnot's page,
`page-run`, `page-post` and `page-givvy`, hand it each thing they are
to do, and it says whether and when that may be done, and how it
ended. It never touches the page itself, keeps nothing past a reload,
and shows a person nothing: a refusal is a reason, and the feature
that was pressed chooses its words. "Tried" in this doc means on
Chromium 159, on a page made for it, before the module was written.

**A leave** is what lets an action start. This module alone makes
one, and an action without one cannot be asked for. There are two:

| A leave | Is given for | Lets start |
|---|---|---|
| of a press | a real press of the seller's, by `pressed` | one action, or as many as the feature named with it: 3 for "Run next 3". The first is the press itself. The rest, a row, start by themselves |
| of a timer | the asking, by `timed`: a schedule's job is due. That the seller has switched that part on is for the feature to ask first, of `risk-switches` | one action, by itself |

- A real press is a `click`, or a `keydown` that is no repeat of a
  held key, which the browser itself marks as a person's
  (`isTrusted`). A script's `click()`, an event that a script made,
  and a real one that a script sent again are not marked so (tried).
  No other event counts. A form's `submit` least of all: it is marked
  as a person's also when a script asked for it (tried).
- One press gives one leave. The same event handed in again is no
  press.
- A leave is over when its count is used up, and when "Stop
  everything" is pressed after it was given.
- It is over as well when its first ask is refused: a press that came
  at the wrong time is not carried out later.
- It is over when an action of it ends in any way but seen. So a row
  halts at the first product that did not start, and nothing can be
  tried again on the same press.
- A later ask of a row that is refused as `busy` or `unknown` uses up
  nothing, and the feature may ask again. Refused in any other way, the
  leave is over.

**Two lanes.** `start` is for auctions and givvys, `post` for lines in
the chat. In each lane one action is under way at a time, and neither
lane waits for the other. An action asked for while its lane is taken
is refused, never put in a queue.

**An action's way.** The part that acts hands `act` one function,
which gets a `step` with four things: a life for the listeners and
timers it needs, `last` for the one press that does it, `seen` and
`fail`. It may open and fill in what it must first. It sets its watch
for the result before it calls `last`.

| Stage | What goes on | Ends |
|---|---|---|
| asked | The life, the leave and the lane are looked at, in that order. | at once: refused, or on |
| waiting | A post alone: what is left of the least gap runs out. The lane is taken. | after 2 seconds at most. With nothing left to wait for, the function is called within the call of `act` |
| getting ready | The function works towards its last press. | at `last` or `fail`; after 5 seconds as `slow` |
| pressed | `last` has made the press. The page is watched for the result. | at `seen` or `fail`; after 10 seconds as `notConfirmed` |

- `last` makes its press at most once for an action, and only while
  the action is still on. It says whether it did.
- `seen` counts only after `last`. `fail` gives the acting part's own
  reason; after `last` it is for what the page itself says, as an
  error of Whatnot's. When in doubt the part says nothing, and the
  time runs out.
- However an action ends, its life ends with it, and so does all that
  was set in it. A half-filled form is put right by the part, in that
  life's `atEnd`.
- Nothing here calls the function a second time.
- The times are fixed. Nothing is random, and nothing is done to look
  human (D16).

**How it ends.** The answer is the value that `seen` was given, the
acting part's own reason, or one of these:

| Reason | When | Was anything done on the page? |
|---|---|---|
| `busy` | the lane is taken | no |
| `spent` | the leave is over by anything but a stop, or was not made here | no |
| `stopped` | "Stop everything" was pressed after the leave was given and before the last press; or a timer's leave is asked with while a stop holds | no |
| `unknown` | it is not known yet whether a stop holds, and the ask is not the press itself | no |
| `gone` | the life that `act` was given ended before the last press | no |
| `slow` | the last press was not reached in time | no |
| `broke` | the function threw before the last press | no |
| `notConfirmed` | after the last press the result was not seen in time, or the life ended first | it cannot be told |

"No" means that nothing was started or posted.

**Which life.** An acting part gives `act` the life that `shell`
started it with, which ends when Whatnot's page moves on or the
extension reloads. It does not give the one that `page-health` hands it
with its places: that ends as soon as one of them is redrawn or leaves
the page ([page-health.md](page-health.md#2-behaviour)), as the start
button may do because the auction began, and a run that worked would
read as not confirmed.

**When a part goes off** (D16). The acting part asks `whole` when it
begins and again right before `last`, and fails with its own reason
where the answer is no. That ends the action before anything is
started, and the row with it. Between two products of a row no action
is under way, and nothing here notices: a part that is still lost at
the next product halts the row there, and one that is back by then does
not. What a row does when the reader it waits on goes off is
`run-sheet`'s (`docs/QUEUE.md`).

**The least gap.** From the last press of one post to the start of the
next one's getting ready are 2 seconds at least, however the first
one ended. The first post waits until 2 seconds after the module
started in the page, so the gap holds over a reload too. An early post
waits for what is left, with its lane taken.

**A double press.** Each lane stays taken for a second after a last
press, also when the answer came sooner. The second click of a double
click is thus refused as `busy`, whatever the page shows by then (L3).
A post asked for after that second waits for the rest of the gap.

**The stop.** What `stop-all` tells it, and what follows:

| | Not known yet | A stop holds | None holds |
|---|---|---|---|
| It is so | from the start of the page's script | after `stop`, or `known(true)` | after `go`, or `known(false)` |
| The press itself | starts | starts | starts |
| The rest of a row | `unknown` | starts, if the row was pressed after the stop | starts |
| A timer's action | `unknown` | `stopped` | starts |

- `stop` holds at once. Every leave given before it is over. An action
  that has not made its last press ends as `stopped`, a waiting post
  among them. One that has made it is watched to its end: an auction
  that is running goes on.
- A press made after the stop is the seller's word for that action, or
  for that row, and for nothing else. The loops and timed jobs stay
  stopped until `go`, which needs a real press.
- `known` says what was kept from before the reload. It counts only
  while nothing is known: a stop pressed before the storage has
  answered is not undone by the answer.
- A move of Whatnot's page to another place without a reload changes
  none of this, and neither the gap nor a lane.

**What goes on by itself.** A feature that starts a row, and later a
loop, says so with `runs` for as long as it goes on. `stop` calls each
one's `end` at once and gives back which they were, so that
`stop-all` can say what it stopped.

**What throws.** What the function, the press handed to `last` or an
`end` throws is handed to the browser as an uncaught error of the
script's own world, once. Before the last press the action ends as
`broke`. From it on the action is watched on, since the press may have
been made. The other `end`s are called all the same.

**What it leaves to others.**

- Whether an auction or a givvy is running on the page, and whether
  Whatnot's controls are there: the acting part looks before it calls
  `last`, and fails with its own reason. This is also what holds
  between two tabs, each of which has a guard of its own.
- That `timed` is called only for a part the seller has switched on:
  nothing here can tell. Its first callers come in phase 6, and
  `docs/QUEUE.md` asks the design of `risk-switches` to be the one that
  gives such a leave out.
- Whose words a line is (D15): `page-post`, which takes the leave
  beside the line.
- The words for each reason: the feature that was pressed.
- Keeping the stop over a reload, its button and its words:
  `stop-all`. Until it is built nobody says `known`, so a press works
  and a row is refused at its second (`docs/QUEUE.md`).
- A held Enter: Chrome makes a real click of each repeat, and the
  click does not show it. Kept from its default, the repeated
  `keydown` makes none (tried). That is for the feature whose button
  it is (`docs/QUEUE.md`).
- The times of timed jobs, and what was missed: `schedules`.

## 3. Interface

Its face is `src/action-guard/index.ts`, which the build writes. It
exports the names below and no other.

```ts
type Leave                       // sealed: made here alone, with nothing in it to read
type NotPressed = { kind: 'notPressed' }

// For a feature: what was pressed, what is due, what goes on.
function pressed(event: Event, times?: number): Result<Leave, NotPressed>   // times: 1 unless named
function timed(): Leave
function runs(life: Life, what: Running, end: () => void): Stop
type Running = 'row'

// For a part that acts on the page.
function act<T, R extends Reason>(
  life: Life,
  lane: 'start' | 'post',
  leave: Leave,
  action: (step: Step<T, R>) => void,
): Promise<Result<T, R | Refused | Unclear>>
type Step<T, R> = {
  readonly life: Life
  last(press: () => void): boolean
  seen(value: T): void
  fail(reason: R): void
}
type Refused = { kind: 'busy' | 'spent' | 'stopped' | 'unknown' | 'gone' | 'slow' | 'broke' }   // nothing was done
type Unclear = { kind: 'notConfirmed' }                                      // it cannot be told

// For stop-all alone.
function stop(): readonly Running[]
function known(held: boolean): void
function go(event: Event): Result<null, NotPressed>

// For schedules.
const LEAST_GAP: number          // in milliseconds
```

- The life that `act` takes is the acting part's own, from `shell`
  (Behaviour, "Which life").
- `Life` and `Stop` are `lifecycle`'s, `Result` and `Reason` are
  `types`'. The module depends on those two alone, and knows no part
  that acts and no feature.
- The promise of `act` always settles, and never with a throw.
- A feature takes the leave in the handler of the press, and hands it
  to the acting part with what is to be done. The acting part's own
  face asks for a `Leave`, so the type check refuses an action asked
  for without one. An acting part names none of its own reasons as
  `Refused` or `Unclear` does.
- It grows in one place: a module that brings a loop adds its name to
  `Running`, in the slice that builds it. A new kind of action is a
  new acting part and changes nothing here.
- It has no line in `shell`'s list of the page's parts. Its state is
  the page's script's own, one for each tab, and starts as the script
  does.
- In another module's unit test the real module runs under the fake
  clock. jsdom marks no click as a person's: the test stands a `Proxy`
  over an event, which says `true` for `isTrusted` (tried). A first
  post waits for the least gap, so the test moves the clock.

## 4. Acceptance

Each line is proved by unit tests in `src/action-guard/`, in jsdom
under Vitest's fake clock, on the real `lifecycle`, with actions of
the tests' own and the stand-in for a real press above. Each test
starts with the module loaded anew. What only Chromium can show, which
events it marks as a person's, was tried by hand; `docs/QUEUE.md`
asks the first feature with a button to prove it on the built helper.

1. Of auctions and givvys one runs at a time, and of posts one, apart: a line waiting to be seen in the chat never holds up "Run next". A press that is refused says why, and every wait has an end. With an action under way in a lane, a second in that lane is answered `busy` and its function is never called, not later either; one in the other lane has its function called within the call of `act`. The same with a post that waits for the gap. In either lane, after an answer that came at once, the lane is `busy` until a second after the last press, and free then. An action that never calls `last` ends as `slow` at 5 seconds, one that calls it and nothing more as `notConfirmed` 10 seconds after it, neither sooner, and the next action in the lane then starts. Each reason in the table "How it ends" is given in the case it names. Proved by a test of each, in `src/action-guard/lanes.test.ts`.
2. An action whose result cannot be seen on the page ends as "not confirmed", and is not tried again on its own. With `last` called and no `seen`: the answer is `notConfirmed` after 10 seconds, and at once when the life ends sooner. The function and the press have each been called once, also after a further hour of the clock. A second call of `last` presses nothing and says no, and so does one after the action has ended. `seen` before `last` ends nothing. The same leave asked with again is `spent`, one for three actions among them. Proved by a test of each, in `src/action-guard/confirmed.test.ts`.
3. A made-up press, one that no person made, starts nothing. `pressed` and `go` answer `notPressed` to a script's `click()`, to a click and a `keydown` that a script made, to a `submit` marked as a person's, and to a repeat of a held key; `pressed` does so to a real press handed in a second time. A real `click` and a real `keydown` each give a leave. A `go` refused leaves the stop as it was. A leave not made here, put past the type check, is `spent`, and the action's function is not called. Proved by a test of each, in `src/action-guard/pressed.test.ts`.
4. Two posts are never closer than the least gap. Of ten posts, each seen at once and the next asked for as soon as the lane is free, the presses are 2 seconds apart, to the millisecond each time. It holds after a post that failed right after its press, after one that is `notConfirmed` at once because its life ended right after its press, and for a post of a timer after one of a press. The first post is made 2 seconds after the module was loaded, and not before. A post asked for later than that has its function called within the call of `act`. Proved by a test of each, in `src/action-guard/gap.test.ts`.
5. After "Stop everything", nothing starts by itself until the seller says so. The seller's own press always works. After a reload, until it is known whether a stop holds, only a real press starts anything. Each of the nine cases of the table under "The stop" is as it says. At `stop`: a leave given before is answered `stopped`, at its first ask and at a later one; an action getting ready and a post that waits end as `stopped` at once, with their press never made; one past its last press still gets its answer. A row pressed after the stop goes on to its last, while a timer's action is `stopped`; after `go` with a real press it starts. `known(false)` after `stop`, and `known(true)` after `go`, change nothing. After a move of the page without a reload a stop still holds. Proved by a test of each, in `src/action-guard/stop.test.ts`.
6. A row halts where it should, and "Stop everything" ends it at once. A leave for three starts three actions and a fourth is `spent`. When the second fails, breaks, is not confirmed or loses its life, the third is `spent`. When the second is refused as `busy` or `unknown`, it starts when asked again later; refused as `gone`, the leave is `spent`. `stop` calls the `end` of each thing that goes on, within its call, and gives back their names; one taken off before, or whose life has ended, is neither called nor named. Proved by a test of each, in `src/action-guard/row.test.ts`.
7. It leaves nothing behind, and swallows nothing. However an action ends, a listener and a timer set in its life are not called again, and the module has no timer set. When the life given to `act` ends, a waiting action and one getting ready end as `gone`, and the lane is free. An action that throws before `last` is `broke`; a press that throws is watched on, and can still be `seen`. An `end` that throws does not keep the next from being called. Each error reaches the `error` event of the script's own world, once. Proved by a test of each, in `src/action-guard/leaves.test.ts`.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. The first three are felt by the seller; this
run leaves such choices to its helpers where they can be undone.

| Decision | Why | What else was considered |
|---|---|---|
| The least gap between posts is 2 seconds, and an early post waits for the rest of it. Taken, for review. | A seller who types two short lines loses at most 2 seconds and presses Enter once (D1). The host's posts, minutes apart, are not touched by it. The wait has an end, and one post waits at most, since the lane is taken. | Refusing an early post: a second press for nothing. A longer gap, as 5 seconds: safer against Whatnot taking the posts for spam, whose limit nobody knows, and slow for a seller who answers the chat. |
| An action has 5 seconds to reach its last press, and 10 more to be seen. The times are the same for every action, and are kept here. Taken, for review. | Every wait then ends, whatever an acting part forgets. Ten seconds outlast a slow line in most cases; a false "not confirmed" halts a row in mid-show, and a longer wait keeps "Run next" from working. | A time from each acting part: one more thing to get wrong, for parts that nobody has designed yet. One time for the whole: it could not tell "nothing was started" from "it cannot be told". |
| An action asked for while its lane is taken is refused, and a refused press is over. Taken, for review. | A press carried out later than it was made can start the wrong product. A second press while one runs does nothing (`try-run-next`, line 2). | A queue: the same double press, only later (L3). |
| The last press goes through the guard, by `last`. Taken, for review. | To start an auction takes several clicks, and "Stop everything" may come between them: without this the auction would start after the stop. It also tells "nothing was done" from "it cannot be told", and holds the press to one. | The action as one call that the guard starts and waits for: simpler, and blind to all three. |
| A leave is a sealed thing which the acting parts ask for, and one press gives one. Taken, for review. | No acting part, now or later, can be asked for an action without a leave: the type check holds that. That a press was real is judged once, here. That a timer's leave is for a part switched on is not held here (What it leaves to others). | A yes or no handed along with the action: any caller could write yes. The event itself handed down: every acting part would judge it. |
| Only a click and a first `keydown` are presses. Taken, for review. | Tried: Chrome marks a form's `submit` as a person's when a script asked for it, so `isTrusted` alone is not enough. `chat-box` takes its Enter from the key, or from its button's click. | Any marked event: a script of Whatnot's page, which can reach the helper's open shadow root, could then post. |
| A press for several actions names how many. Taken, for review. | The row has an end the guard knows, and a fault in a feature cannot run a fourth product. | A leave that lasts until the row says it is done. A new press for each: not a row. |
| A row pressed after a stop goes on, though the stop still holds for loops and timed jobs. Taken, for review. | That press is the seller's word for that row. They need not first lift a stop, which would set the loops going too (D1). | A stop that holds a row back until it is lifted: "Run next 3" would run one and say no more. |
| Each lane stays taken for a second after its last press. Taken, for review. | L3 asks for a cooldown. Without it a double click whose first line was seen at once would post a second time, after the gap. Nobody types and sends a new line within that second. | No more than the wait to be seen: for an auction it leans on the acting part's look at the page, and for a post nothing would hold. |
| An action lasts as long as the life its part was started with, and the part looks for its places itself before the last press. Taken, for review. | The press may take its own button off the page, which ends the life that goes with the button. The result must still be watched for. | The life that `page-health` hands out: it stops an action by itself when a place is lost, and calls a run that worked not confirmed. |
| The state is the script's, not a life's, and the first post counts the gap from the start. Taken, for review. | A move of Whatnot's page must not undo a stop or free a lane. The time of the last post is lost in a reload, and counting from the start holds the gap without storing anything. | Keeping the last post's time in `store`: a wait for the background part before each first post. |
| `depends` gains `lifecycle`. Proved by unit tests alone, and the done-check stays. Taken, for review. | Every timer is set through `lifecycle` (L23). All of it is a clock and a few rules, which jsdom gives, but for the mark of a real press, which needs a button of the helper's. | An end-to-end test with a button of its own: a line in `shell`'s list for a test alone. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D16 for what the module
  is for, D1 for why a wait is short, D5 and D21 for which posts need
  a switch and which do not.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L3 for the
  double press, L5 and L6 for what a test may reach.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and that nothing is retried after an
  unclear answer.
- [lifecycle.md](lifecycle.md#2-behaviour): a life and its parts,
  `after`, `atEnd`, and how another module's unit test uses it.
  [types.md](types.md#2-behaviour): a result and a reason, and how a
  sealed type is made.
- [page-health.md](page-health.md#2-behaviour): `whole`, which an
  acting part asks before its last press, and the life of its places,
  which is not the one for `act`.
- [page-run.md](page-run.md), [page-post.md](page-post.md) and
  [page-givvy.md](page-givvy.md): the parts that act.
  [run-sheet.md](run-sheet.md) and [chat-box.md](chat-box.md): the
  first to take a press. [stop-all.md](stop-all.md): the button.
  [schedules.md](schedules.md) and
  [risk-switches.md](risk-switches.md): the timed jobs and their
  switches, in phase 6.
- [src/page-health/health.ts](../../src/page-health/health.ts): the
  pattern for state that is the script's own, for `performance.now()`
  as the clock, and for an error handed on with `reportError`.
  [src/page-health/stand-ins.testing.ts](../../src/page-health/stand-ins.testing.ts):
  the pattern for a test's stage. It is that module's own: no other
  may import it.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Nothing yet. The design is of 2026-12-23. It turns on what was tried
that day on Chromium 159 and in jsdom: which events the browser marks
as a person's.
