---
module: lifecycle
state: built
approved: 2026-12-17
kind: library
phase: 1
order: 2
depends: []
files: [src/lifecycle/**, e2e/lifecycle/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/lifecycle/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of lifecycle", size: S, state: landed}
  - {id: 2, kind: build, title: "setting and removing listeners, observers and timers", size: S, state: landed}
---

# lifecycle: the one place a listener, an observer or a timer is set

## 1. Purpose

The one place where a listener, an observer or a timer of the page's script is set, so that every one of them is removed when Whatnot's page moves on or the extension reloads (L23). It does not decide what they do.

## 2. Behaviour

A library for the helper's own code. It shows a person nothing,
keeps nothing and sends nothing.

**A life.** Everything is set in a life: a stretch of time with an
end. When a life ends, all that was set in it is removed, in the
reverse of the order it was set, and no handler set in it is called
again. The only way to a life is `start`, or a part of a life
already held.

| Operation | Takes | What it does |
|---|---|---|
| `start` | a function `each`; if wanted, a function `place` | Calls `each` at once with a new life and the page's address. After each move of the page to another place it ends that life, then calls `each` again with a new one. Gives back a function that ends the life of the moment and starts no more. |
| `listen` | a target, an event's name, a handler; if wanted: capture, passive, once | Sets the handler as a listener of that event. |
| `watch` | a node, what to watch for, a handler | Sets a mutation observer on the node. |
| `sized` | an element, a handler | Sets a resize observer on it. |
| `seen` | an element, a handler; if wanted, the observer's options | Sets an intersection observer on it. |
| `after` | a time in milliseconds, a handler | Calls the handler once, that long from now. |
| `every` | a time in milliseconds, a handler | Calls the handler each time that long has passed. |
| `frame` | a handler | Calls it once, before the next frame is drawn. |
| `idle` | a handler | Calls it once, when the page next has nothing to do. |
| `atEnd` | a handler | Calls it once when the life ends: for what must be undone and is none of the above. |
| `part` | nothing | Gives a life inside this one. It ends with this one, or sooner at its own `end`. |

Each of `listen` to `atEnd` gives back a function that removes that
one thing and nothing else; a second call of it does nothing.
A thing that is called once is removed before its call. `ended` says
whether a life is over, and says so as soon as the page has moved or
the extension has gone, though the end itself has yet to come: code
that waited for something asks it before it goes on.

**When a life ends.** Whichever comes first:

- Whatnot's page moves to another place without a reload. A place
  is an address, and by default every change of it is a move, down
  to what follows `#`. Where `start` was given `place`, which names
  the place an address belongs to, a life lasts as long as the name
  stays the same.
- The extension reloads: it is updated, switched off, removed or
  loaded again. Chrome leaves the old copy of the script in the
  page, cut off from the extension, and goes on calling all it had
  set. Its lives end, and none is started in it again. Where there
  was no extension when `start` was called, as in a unit test, the
  lack of one ends nothing.
- Its starter calls the function that `start` gave back, or a
  part's holder calls its `end`.

When the page itself goes, by a reload, a move to a new document or
the tab closing, everything goes with it and the module has nothing
to do.

**When it looks.** Before every call of a handler set through it:
if the life should have ended, it ends then, and the handler is not
called. When Chrome says that the address has changed. And once a
second by a timer of its own, for a page where nothing happens.
Chrome may slow that timer in a tab that is out of sight; the look
before each call does not wait for it. Its own watch is the one
thing that outlives a move: it is how `each` is called again.

**After the end.** A setter of a life whose `ended` is true sets nothing,
and what it gives back does nothing; `atEnd` then calls its handler
at once, and `part` gives a part that is over from the start. What
a handler throws is not caught here. The browser itself calls each
`atEnd` handler, so when one throws, the rest is removed all the same,
and the error is an uncaught one, which Whatnot's page does not see.
What `each` throws goes on to whoever called: `start`'s own caller the
first time, the browser after a move. Nothing set before the throw is
lost: it leaves at the life's end. Where `place` throws, `start`
sets nothing, and after a move no handler is called and `place` is
asked again at the next look.

**What it leaves to others.**

- What a handler does, and which addresses are the seller live
  page: its callers', and `shell`'s.
- The `on...` attributes of the helper's own screen. They go with
  the screen, which its owner takes out of the page in an `atEnd`.
- An extension's own events, such as a message listener, which is
  `router`'s, or an alarm, which is `schedules`'. Whoever sets one
  hands its removal to `atEnd`.
- Time that outlasts the background part's sleep (L2): what must
  fire later is `schedules`' (L14).

**Outside the page's script.** Lint sends the timers of every part
here, all but `obs-link`'s, so the module also runs in the helper's
own pages and in the background part. Nothing moves there: `each`
is called once, and a life ends with the extension's reload, at its
starter's word, or with the part's sleep. Where the place it runs
in lacks a thing, as the background part lacks frames, idle
callbacks and observers, and jsdom some of them, the setter of that
thing sets nothing and its handler is never called.

## 3. Interface

Its face is [src/lifecycle/index.ts](../../src/lifecycle/index.ts).
It exports `start` and, as types, `Life`, `Part`, `Stop` and
`ListenOptions`.

```ts
function start(
  each: (life: Life, address: URL) => void,
  place?: (address: URL) => string,
): Stop

type Stop = () => void

type Life = {
  readonly ended: boolean
  listen(target: EventTarget, type: string, handler: (event: Event) => void, options?: ListenOptions): Stop
  watch(target: Node, what: MutationObserverInit, handler: (changes: MutationRecord[]) => void): Stop
  sized(target: Element, handler: (entries: ResizeObserverEntry[]) => void): Stop
  seen(target: Element, handler: (entries: IntersectionObserverEntry[]) => void, options?: IntersectionObserverInit): Stop
  after(ms: number, handler: () => void): Stop
  every(ms: number, handler: () => void): Stop
  frame(handler: (time: number) => void): Stop
  idle(handler: () => void): Stop
  atEnd(handler: () => void): Stop
  part(): Part
}

type Part = Life & { end(): void }
type ListenOptions = { capture?: boolean; passive?: boolean; once?: boolean }
```

- `shell` calls `start` once and hands the life on to the parts it
  starts. Each call of `start` stands alone.
- No setter bears the browser's own name for the thing: lint
  refuses a call of anything named `addEventListener`, `setTimeout`,
  `setInterval` or `requestAnimationFrame` outside this module.
- For a window, a document or an HTML element, `listen` gives the
  handler the event's own type: a `KeyboardEvent` for `keydown`. For
  any other target it is a plain `Event`, as above.
- It uses nothing of `types`. Nothing here can fail with a reason,
  and a life is not plain data: it never crosses to the background
  part.
- Another module's unit test uses the real module, under Vitest's
  fake clock, and ends what it started with the function that
  `start` gave back. It needs no stand-in for this module. It moves
  the clock by a stretch and never asks for every timer to be run
  out: the module's own look repeats for as long as a `start` is
  live. For a thing jsdom lacks, a resize or intersection observer
  or an idle callback, the test gives a stand-in of the browser's
  thing.

## 4. Acceptance

Each line is proved by a unit test in `src/lifecycle/`, run in jsdom
under Vitest's fake clock, under a heading with the line's number.
`src/lifecycle/stand-ins.testing.ts` holds the stand-ins, a count of
all that is set, and the table of the eight things. A test
moves the page with the page's own `history.pushState`, and stands
in for a reload by taking the extension's id away from the copy
that was started. jsdom has no word of a move, no resize or
intersection observer and no idle callback: for each of these the
test gives a stand-in that records what was set and what was
removed. What only Chrome can show, that it tells the script of a
move and takes the id from a cut-off copy, was tried on Chromium by
hand, on the built module too. It is proved
end to end where the extension is first loaded in a test: `shell`'s
draft line 4 holds the move, and `docs/QUEUE.md` asks `shell`'s
design to prove the reload there too.

1. Whatever was set in a life is gone after Whatnot's page moves to another place without a reload: with no `place` given, to any other address. For each of the eight things that can be set: once the address has changed, its handler is not called again, though its event is sent, its node changes or the clock passes its time, and each `atEnd` handler has been called once. This holds at the first thing that happens after the move; with nothing happening, once the clock has moved a second; and at once on Chrome's word of the move. Proved by a test of each, in `src/lifecycle/move.test.ts`.
2. Whatever was set through it is gone after the extension reloads, and nothing is left running twice. Once the old copy's extension is gone: no handler it set is called again, at the first thing that happens, or with nothing happening once the clock has moved a second; its `atEnd` handlers have each been called once; `each` is not called in it again; and it has nothing left set, its own timer included. With a new copy started in the same page, one event calls one handler, the new copy's. Where there was no extension when `start` was called, nothing ends for the lack of one. Proved by a test of each, in `src/lifecycle/reload.test.ts`.
3. A timer set through it can be driven by a test's fake clock. Under the fake clock `after` calls its handler once when the clock reaches its time and not before, `every` once for each stretch the clock is moved through, and `frame` at the clock's next frame. Nothing of the module happens by real time: its own look once a second moves with the same clock. Proved by a test of each, in `src/lifecycle/clock.test.ts`.
4. After a move, `each` is called again, once, with a new life and the new address, and the life before has ended first: at no time is something of both set. With `place` given, a move inside one place ends nothing and calls nothing, and a move to another place does both. After the function that `start` gave back was called, a move calls nothing, and the module has nothing left set, its own timer included. Proved by a test of each, in `src/lifecycle/move.test.ts`.
5. One thing can be removed alone. The function a setter gave back removes that one thing and leaves the rest, and called twice it does nothing more. A part that is ended takes what was set in it and nothing else, and a life that ends takes its parts with it. Proved by a test of each, in `src/lifecycle/life.test.ts`.
6. A life that is over sets nothing. A setter called on it never calls its handler, `atEnd` calls its handler at once, and `part` gives a part that is over from the start, which sets nothing either. Proved by a test of each, in `src/lifecycle/life.test.ts`.
7. An end is whole. When one `atEnd` handler throws, everything else set in the life is still removed, the other `atEnd` handlers are still called, and the error reaches the `error` event of the script's own world, uncaught. Proved by a test, in `src/lifecycle/life.test.ts`.
8. It runs where there is no page, as in the background part. With no document, no frame, no idle callback, no observer and no word of a move: `start` calls `each` once, `listen`, `after`, `every`, `atEnd` and `part` do as they do in a page, the reload ends the life as in line 2, and each setter whose thing is missing sets nothing, throws nothing and never calls its handler. Proved by a test of each, run with those things taken away, in `src/lifecycle/background.test.ts`.

## 5. Decisions

Each was taken by a helper: the last two by the one that built the
module, on 2026-12-23, the rest by the one that designed it, on
2026-12-17. The module shows a person nothing, and each can be
undone later.

| Decision | Why | What else was considered |
|---|---|---|
| Everything is set in a life, and the only way to a life is `start`, which ends it at the page's next move. Taken, and kept, as the owner answered on 22 December 2026. | Line 1 then holds for whatever is set, with no tie that a caller could forget. `shell` learns of each new address by being called again, so it needs no watcher of its own that would have to outlive the move. | A life as long as the script's, and a watcher of the address handed to `shell`: one thing set in the long life by mistake, and it outlives the page it was for. |
| Which addresses are one place is the starter's to say, with `place`. By default every change of the address is a move. Taken, and kept, as the owner answered on 22 December 2026. | Whatnot's addresses are not seen before the first capture (D12), and which of them is the seller live page is `shell`'s to say. The default is line 1 as it was first written. With no `place`, a show's page that changed what follows `?` would lose the chat on screen, which is saved nowhere (D17). | This module knowing the seller live page's address: a guess today, and a decision that is not its own. |
| It looks before each call, on Chrome's word of a move, and once a second. Taken, and kept, as the owner answered on 22 December 2026. | A copy that is cut off is told nothing: the trial saw its timer, its listener and its observer all still called. The look before each call makes "not called again" hold with no gap, whichever signal fails. Chrome's word takes the helper's screen away at once. The look once a second is for a page where nothing happens, and for the reload, of which there is no word at all. | WXT's own context (D7): it sets no observer, its listeners are still called in a cut-off copy until one of its timers notices, and its word of a move comes before the move, also for one that is then called off. Chrome's word alone: jsdom has none, and it says nothing of a reload. Its `navigate` event: it comes before the move, `currententrychange` after it (tried). The look once a second alone: up to a second of the helper's screen over Whatnot's next one. |
| The reload is read from the extension's own id, which a cut-off copy no longer has. The copies tell each other nothing through the page. Taken, and kept, as the owner answered on 22 December 2026. | Tried on Chromium: the id is gone at once. It needs no listener that Whatnot's page could reach (L23). Where there was no id to begin with, nothing ends, so every other module's unit tests run on the real module. | An event in the page by which a new copy tells the old one to stop, as WXT does: Whatnot's page could send it too. `shell` may still pass WXT's own sign on to the function `start` gives back. |
| It offers one setter for each of the eight things lint bans elsewhere, and no other way to set time. Taken, and kept, as the owner answered on 22 December 2026. | Lint's message says "Use what `@/lifecycle` exports", so each must be there: the first module to need a missing one would be stuck, or would have to write inside a module that is not its own. All eight are one pattern. A module that wants to wait in a promise wraps `after`. | Only what phase 1 uses, the listener, the mutation observer and the two timers: smaller, and the gap would show in a later phase, in a slice of another module. |
| What a handler throws is not caught, and an end removes everything whatever one `atEnd` handler throws. Taken, and kept, as the owner answered on 22 December 2026. | An error is never swallowed (ARCHITECTURE.md), and a module's handlers give results and are not meant to throw. Tried on Chromium: an uncaught error of the page's script does not reach Whatnot's page. A removal that stopped halfway would leave things set, against line 1. | Catching a throw and ending the life: this module would decide what a failure means, with nowhere to say it (D17). |
| It also serves the helper's own pages and the background part, past the page's script that the Purpose names, and a setter whose thing is missing there sets nothing. Taken, and kept, as the owner answered on 22 December 2026. | Lint sends every part's timers here, all but `obs-link`'s: a module of the background part would otherwise have no timer at all. Nothing here throws (ARCHITECTURE.md), so a missing thing is met by setting nothing, in the background part and in jsdom alike. | The page's script alone: `seller-api` or `settings` could then set no timer without a change to lint, which is the owner's (D19). A stand-in of its own for a missing thing, such as a timer for an idle callback: a second behaviour to prove, for a call that is a mistake there. |
| A timer takes the clock as it is when the timer is set, and no clock is handed in. Acceptance is proved by unit tests alone, and the done-check stays. Taken, and kept, as the owner answered on 22 December 2026. | Vitest's fake clock then drives every timer and the module's own look, with nothing added (line 3). An end-to-end test needs the extension loaded, which is `shell`'s; what only Chrome can show was tried by hand, and is proved where `shell` first loads the extension in a test. | A clock passed to `start`: a second way to tell the time, and in the shipped script a handle on the helper's timers. An end-to-end test with an extension of its own: a second build beside WXT's. |
| `ended` is true, and the setters set nothing, from the moment the page has moved or the extension has gone, and stays so if the page moves back. Asking ends nothing. Taken, for review. | Code that asks after a wait may be the first thing to run after a move, and would else go on in a page that has left. The end, and `each` with the new life, still come by a look, never in the middle of the code that asked. | `ended` true only after the end: up to a second late where Chrome's word fails. A look inside `ended`: `each` would start the next place's parts in the middle of the old one's code. |
| The browser calls each `atEnd` handler, as a listener on a target of the module's own. Taken, for review. | What it throws is then uncaught by itself, in the script's own world and at once, in Chrome and in jsdom alike, with no catch in the code. | `reportError`: tried on Chromium, it does the same, but jsdom lacks it, so every module's test of a throw would need a stand-in. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a module may use, how a failure is reported, and that time
  is faked in a test.
- [RULES.md](../RULES.md) and
  [eslint.config.js](../../eslint.config.js): the rule that sends
  every listener, observer and timer here. `LIFECYCLE_GLOBALS` and
  `LIFECYCLE_SYNTAX` are the eight things and the four names;
  `obs-link` alone is let off; the tests' own ban on real timers is
  there too.
- [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L23 for why
  the module is, L2 and L14 for time in the background part, L11
  for why little here leans on WXT.
- [PLAN.md, Decisions](../PLAN.md#decisions): D7 for Chrome alone,
  D12 for why Whatnot's addresses are not known yet, D17 for why
  nothing is logged.
- [shell.md](shell.md): calls `start`, says which addresses are one
  place, and is where the move and the reload are proved on
  Chromium (its draft line 4, and `docs/QUEUE.md`).
- [router.md](router.md) and [schedules.md](schedules.md): the
  message listeners and the alarms, which are not set here.
- [vitest.config.ts](../../vitest.config.ts): the unit tests run in
  jsdom, which moves its address with `history.pushState` and fakes
  timers and frames.
- `wxt/utils/content-script-context`, in the installed WXT: its own
  context, which this module stands in place of.
- [src/lifecycle/life.ts](../../src/lifecycle/life.ts): a life, its
  setters and its end. A ninth thing would be a setter there.
  [src/lifecycle/start.ts](../../src/lifecycle/start.ts): when a life
  ends and the next begins.
- [src/lifecycle/stand-ins.testing.ts](../../src/lifecycle/stand-ins.testing.ts):
  the pattern for a stand-in of what jsdom lacks. It is this module's
  own: no other may import it.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Built on 2026-12-23, in one build slice after the design of
2026-12-17. What both settled is in the sections above.
