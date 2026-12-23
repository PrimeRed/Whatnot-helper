---
module: router
state: built
approved: 2026-12-17
kind: background
phase: 1
order: 3
depends: [types]
files: [src/router/**, e2e/router/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/router/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of router", size: S, state: landed}
  - {id: 2, kind: build, title: "checking the sender and the shape, and handing on", size: S, state: landed}
---

# router: the door of the background part

## 1. Purpose

Every message to the background part comes through it. It checks who sent the message and what it holds, hands it to the part it is for, and refuses the rest (L23). It does nothing with a message itself.

## 2. Behaviour

A service of the background part, with the one way to it for the
helper's other parts. It shows a person nothing: a refusal is a
reason, and the module that shows one chooses its words. It keeps
nothing: each message is judged alone, so the background part's
sleep (L2) costs it nothing.

**The door.** `open` sets one listener, for the messages of the
extension's own parts, and gives back the function that removes it.
A message is asked four things, in this order, and the first it
fails is its answer:

| Asked of the message | Refused with |
|---|---|
| Is its sender one of the two that may ask? | `sender` |
| Is it a record whose `kind` is a text on the list? | `kind` |
| Does that kind's entry name this sender? | `sender` |
| Do its fields pass that kind's check: every field the kind asks for, and no other? | `shape` |

One that passes all four is handed to its kind's answerer, as it
came and with who sent it, and the answerer's result is the answer.
A refusal is the result `{ ok: false, reason: { kind: 'refused',
why } }`, and no answerer is called. With the sender judged first,
a stranger learns nothing of the list.

**Who may ask.** What counts is what Chrome says of a sender, as it
was tried on Chromium 158. "Tried" means that throughout this doc.

| Sender | Chrome says |
|---|---|
| `page`: the page's script | The extension's own id. The top frame of a tab, whose frame id is 0. The tab's address now is a seller page, by the function `open` was given, and the frame's origin is that address's. |
| `own`: one of the helper's own pages | The extension's own id and its own origin. Where Chrome names a tab, the top frame of it. In no tab, it comes with neither tab nor frame id. |

Everyone else is refused: the helper's script on another of
Whatnot's pages or in an inner frame, and an own page set inside
another page. The tab's address counts, not the one Chrome gives as
the sender's own, which stays the address the page was loaded at
however the page has moved since. So a seller who came to the show
by a move inside Whatnot's page is let in, and an ask sent once the
page has left the show is refused: what must be kept is saved when
it changes, not when a life ends.

**The table.** `open` is given an entry for every kind on the list
in `types`: who may send it, with no default; the check of what it
asks; and its answerer. The module that answers a kind writes its
entry, in the slice that puts the kind on the list.

**The checks.** A check is put together from these forms and from
nothing else:

| Form | Lets through |
|---|---|
| `flag` | yes or no |
| `whole(least, most)` | a whole number from `least` to `most` |
| `amount(least, most)` | a number from `least` to `most` |
| `oneOf(...names)` | one of those names |
| `name(most)` | a text of 1 to `most` of the letters a to z, large or small, digits, `-` and `_`: what code goes by, such as an id |
| `words(most)` | any text of up to `most` characters: what a person wrote or will read |
| `orNothing(check)` | what `check` lets through, or nothing |
| `list(each, most)` | a list of up to `most`, each let through by `each` |
| `record({ field: check })` | a record of these fields and no other, each let through by its check |

Every text and list has its cap, and every number its range. No
field may be left out: one that may hold nothing holds `null`. What
arrives is what Chrome carried, which was tried: text, numbers, yes
or no, nothing, lists and records. A date arrives as text, a number
that is not one as nothing, and `__proto__` as a field of its own. A
cap counts as JavaScript does: most signs are one, an emoji is two
or more.

**An address.** The door calls nothing on the network, and a field
more than a kind asks is a refusal, so nothing rides in beside. A
`name` is no address and cannot bend one it is put into: it has no
`:`, `/`, `.`, `?`, `#`, `%`, `@`, `\` or space. `words` can be an
address, as the text it is, and the door cannot follow it further.

**An answerer that fails.** When an answerer throws, or its promise
fails, the door answers `{ kind: 'unanswered' }` itself and hands
the error to the browser, as an uncaught one of the background part.
Left to Chrome, the error's text goes to the sender, which was
tried: text of the background part in the page's script (D13). The
door does the same where the function that knows a seller page
throws. An answer that is no plain data, which the type check
refuses, is one Chrome cannot carry: it fails the asker's promise in
words of its own, which was tried, and `ask` gives `unanswered`.

**The way to the door.** `ask` sends one ask, from the page's script
or an own page, and gives a promise of its answer: the answering
module's result, or one of the door's own reasons. It never throws,
and its promise never fails. It gives `unanswered` where Chrome
throws at the call, as in a copy of the script that a reload cut
off; where Chrome's promise fails, as with nobody listening or a
background part stopped under the ask; and where what came back is
no result. It sends once: nothing is retried (L3).

**When the background part wakes.** The listener is set by the time
`open` returns. The background part calls `open` in its first turn
each time it starts, before it waits for anything: Chrome hands the
message that woke it to the listeners set by then, and one set
300 ms late missed it, which was tried. `open` called while a door
stands closes that door first: there is one door, and one answer.

**What it does not listen to.** Of the four names lint keeps for
this module it sets `onMessage` alone: no port, and nothing from
another extension or a web page. Tried: with no such listener,
another extension's message and its port found nobody, and Whatnot's
own script has no way to send.

**What it leaves to others.**

- `shell`: calling `open` in the first turn with every module's
  entry, and saying which addresses are a seller page.
- The asking module: what a refusal or `unanswered` means to the
  seller, and the words for it.
- The answerer: how long an answer may take. The door sets no time.
- The three links out: that none builds an address from `words`, or
  from a setting the page's script may save. Lint lets only those
  three call the network, the manifest check holds what the
  extension may reach and that nobody else may connect to it, and
  `docs/QUEUE.md` asks their designs and `shell`'s for the rest.
- A tell. The list has none. Its listener in the page's script will
  be this module's, since lint lets no other set one, and it is
  designed when the first tell is named (`docs/QUEUE.md`).
- The `message` event of Whatnot's own window: it is no message of
  the helper's, and no part is to listen for one (`docs/QUEUE.md`).

## 3. Interface

Its face is [src/router/index.ts](../../src/router/index.ts). It
exports `open`, `ask` and the nine forms and, as types, `Table`,
`Entry`, `Asker`, `Close`, `Asked`, `Refusal` and `Check`.

```ts
// In the background part.
function open(table: Table, sellerPage: (address: URL) => boolean): Close

type Close = () => void
type Table = { [K in AskKind]: Entry<K> }
type Entry<K extends AskKind> = {
  from: readonly Asker[]
  asks: Check<Omit<Ask<K>, 'kind'>>
  answer: (ask: Ask<K>, from: Asker) => Promise<Answer<K>>
}
type Asker = 'page' | 'own'

// In the page's script and the helper's own pages.
function ask<K extends AskKind>(ask: Ask<K>): Promise<Asked<K>>

type Asked<K extends AskKind>     // Answer<K>, with Refusal among its reasons
type Refusal =
  | { kind: 'refused'; why: 'sender' | 'kind' | 'shape' }
  | { kind: 'unanswered' }

// The checks.
type Check<T>                     // made by the nine forms alone
const flag: Check<boolean>
function whole(least: number, most: number): Check<number>
function amount(least: number, most: number): Check<number>
function oneOf<N extends string>(...names: N[]): Check<N>
function name(most: number): Check<string>
function words(most: number): Check<string>
function orNothing<T>(check: Check<T>): Check<T | null>
function list<T>(each: Check<T>, most: number): Check<T[]>
function record<F>(fields: { [K in keyof F]: Check<F[K]> }): Check<F>
```

- The type check holds a table to the list (line 8). A check that
  asks for more than its kind passes it, and then refuses every
  honest ask, which that kind's first test shows. A kind that asks
  nothing has the check `record({})`.
- The door is made for any list of kinds, and `open` and `ask` are
  that door for the list in `types`. The module's tests use lists
  of their own, so a kind that another module's slice adds changes
  no test here.
- To an asker, `refused` means that its code and the door are out of
  step, or, with `sender`, that the page has left the show: no
  fault. `unanswered` means that the background part is gone or has
  failed. No module gives a reason of its own either of those names.
- An answerer is a plain function, and another module's unit test
  calls it as one. A test of code that asks gives a stand-in for
  Chrome's `runtime.sendMessage`. With no extension at all, `ask`
  gives `unanswered`.
- It uses nothing of `lifecycle`. The function `open` gives back is
  for a test, and for the holder of a life to hand to `atEnd`
  ([lifecycle.md](lifecycle.md)).

## 4. Acceptance

Each line is proved by unit tests in `src/router/`, on lists of
their own, under a heading with the line's number.
A test gives a stand-in
for Chrome's `runtime`, which records each listener set and hands
the door a message with the sender the test names, as Chrome gave
them in the trial. It carries an answer as Chrome
did there: one given after the listener returned is dropped, unless
the listener said that one would come. What only Chrome can show was
tried by hand before the design was written: the sender it names,
that no other extension and no web page reaches the door, and that a
message wakes the background part. It is proved end to end where the
extension is first loaded in a test: `shell`'s draft line 3 holds
the waking, and `docs/QUEUE.md` asks `shell`'s design for the rest.

1. A message from anywhere but the extension's own script on Whatnot's seller page, or its own pages, is refused. The door answers `refused` with `sender`, and calls no answerer, for a sender with another id or none; in a tab whose address now is no seller page, though the page was loaded at one; in an inner frame; whose origin is not that of its tab's address; with no tab's address to go by; of the helper's own origin but set inside another page; and for a kind whose entry does not name it, the page's script and an own page each on a kind that is the other's alone. The sender is judged first: a stranger's message of a kind that is not listed, and a listed kind with a wrong field from a sender its entry does not name, are each refused with `sender`. It hands on a message from the top frame of a tab that shows a seller page, though the page was loaded elsewhere, and one from an own page, in a tab of its own or in none. Proved by a test of each, in `src/router/sender.test.ts`.
2. A message that is not one of the closed list in `types` is refused, with a reason. From a sender that may ask, the door answers `refused` with `kind` for a message that is no record, has no `kind`, or has one that is no text or not on the list: a word every record knows, such as `constructor` or `__proto__`, among them. It answers `refused` with `shape` for a listed kind with a field missing, a field more, one named `__proto__` among them, or a field its check does not let through. No answerer is called. Each form lets through what Behaviour says and refuses the rest: a number out of its range, or not whole where it must be; a text or a list over its cap; a `name` that is empty or has another character; a name not among `oneOf`'s; nothing where something is asked. A message that fits is handed to its answerer once, as it came and with who sent it, and the answerer's result is the answer. Proved by a test of each, in `src/router/shape.test.ts`.
3. No message can make the background part fetch an address that the message names. The door's part is proved by tests: with stand-ins for `fetch`, `XMLHttpRequest`, `WebSocket` and `EventSource`, it calls none of them for any message of these tests, handed on or refused; a message that fits its kind but for one field more, which holds an address, is refused; and where a kind asks for a `name`, each of these is refused: an address with its scheme, one that begins `//`, a host with a dot, a path with `/`, `..`, and a text with `?`, `#`, `%`, `:`, `@`, `\` or a space. What an answerer does with `words` is not the door's to hold (Behaviour, "What it leaves to others"). Proved by a test of each, in `src/router/address.test.ts`.
4. It listens to nothing from other extensions or from web pages. After `open`, one listener is set, on `runtime.onMessage`, and none on `onMessageExternal`, `onConnect` or `onConnectExternal`; `ask` sets none; and after the function that `open` gave back was called, none is left. Proved by a test of each, in `src/router/door.test.ts`.
5. Every message gets one answer, and nothing of an error crosses. When an answerer throws, and when its promise fails, the door answers `unanswered` once, the answer holds none of the error's text, and the error reaches the `error` event of the background part's own world, uncaught. A refusal is answered once too. Proved by a test of each, in `src/router/door.test.ts`.
6. The door stands when `open` returns, and there is one. A message handed over right after the call, with nothing waited for, is answered. After `open` was called while a door stood, one listener is set, and a message is answered once, by the later table. Proved by a test of each, in `src/router/door.test.ts`.
7. `ask` always gives a result. It gives the door's answer as it came: an answer, the answering module's reason, or a refusal. It gives `unanswered`, and neither throws nor fails, when Chrome throws at the call, when Chrome's promise fails, when what came back is no result, and where there is no extension at all. It sends each ask once. Proved by a test of each, in `src/router/way.test.ts`, on a stand-in for `runtime.sendMessage` that does as Chrome did in the trial.
8. The type check holds a table to the list. A table with an entry for every kind, each fitting its kind, passes. One does not pass with a kind left out or not listed; with a check that misses a field, takes a wider form than its kind's, or lets nothing through where the kind asks for something; with an answerer that gives another kind's answer or reason; or with a check the forms did not make. An `ask` does not pass with a kind not listed or a field its kind does not have, nor does a `switch` over an `ask`'s reasons with a `Refusal` left out. The `open` and `ask` that the module exports take every kind on the list in `types` and no other: a test reads the kinds from the list, as the tests of `types` do. Proved by a test of each, in `src/router/table.test.ts`, that runs the type check on a small piece of code.

## 5. Decisions

Each was taken by a helper: the last two by the one that built the
module, on 2026-12-23, the others by the one that designed it, on
2026-12-17. The module shows a person nothing, and each can be
undone later.

| Decision | Why | What else was considered |
|---|---|---|
| The page's script is known by the top frame of a tab whose address now is a seller page, as `open` was told. The sender's own address is not asked. Taken, and kept, as the owner answered on 22 December 2026. | Tried: after a move inside the page, the sender's own address is still the one the page was loaded at, and the tab's has followed. Which addresses are a seller page is not seen yet (D12) and is `shell`'s to say. | The sender's own address: it refuses a seller who came to the show by a move. The origin alone: the script on any of Whatnot's pages could ask. |
| A kind's entry is written by the module that answers it, and `open` takes the whole table at once. Taken, and kept, as the owner answered on 22 December 2026. | `types` gives nothing at run time, and the module that knows a kind says what it holds and who may ask. With no default sender, opening a kind to the page's script shows (`secrets`, draft line 2). A whole table is all there in the first turn. | The checks kept here: each kind then lives in three modules. Answerers added one by one: one added late misses the message that woke the background part. |
| A check is put together from nine forms of this module's, and the type check holds it to its kind. Taken, and kept, as the owner answered on 22 December 2026. | It runs where untrusted ground meets the background part: nine small forms are proved once, and a cap comes with every text and list. | A test written by hand for each kind: the type check cannot hold it to the kind. A library: a dependency (D19) for nine small functions. |
| Text has two forms, `name` and `words`, and there is no form for an address. Taken, and kept, as the owner answered on 22 December 2026. | What code goes by cannot then be an address, or bend one. What a person wrote stays text (D15). | One form for all text: an id could carry `../` or a whole address into a link's request. Refusing every text that reads as an address: `note: call back` reads as one to a browser, and whether a seller's own line may begin with a link is the owner's to say. |
| A field more than a kind asks is a refusal, and no field may be left out. Taken, and kept, as the owner answered on 22 December 2026. | A script and a door that are out of step show at once, and nothing rides in beside what was asked (line 3). | Dropping what is not asked for: the sender never learns of it. |
| Every message is answered, a stranger's too: `refused` with one of three whys, or `unanswered`. Taken, and kept, as the owner answered on 22 December 2026. | The asker's promise always ends (ARCHITECTURE.md). The why tells a builder which check failed, and an asker need not tell the three apart. | Silence for a stranger: the helper's own script in the wrong place would wait and learn nothing. A reason for each why: three cases in every `switch` that mean the same. |
| The door answers for an answerer that fails, and hands the error on to the browser. Taken, and kept, as the owner answered on 22 December 2026. | Tried: Chrome sends the text of what a listener threw to the sender (D13). An error is never swallowed (ARCHITECTURE.md). | Leaving it to Chrome. Catching it and saying nothing. |
| `ask` is this module's. It gives `unanswered` where Chrome fails, and never sends twice. Taken, and kept, as the owner answered on 22 December 2026. | `types` leaves the door's reasons to this module. Chrome fails in three ways, all tried, and one place knows them. Nothing is retried (L3). | Each asker calling Chrome itself. One retry: the ask may have been done already. |
| It sets one listener, for single messages, in the call of `open`, and holds no port. Taken, and kept, as the owner answered on 22 December 2026. | Only a listener of the first turn is sure of the message that woke the background part (L2). | A port held open by the page's script: Chrome cuts it when the background part sleeps. |
| Acceptance is proved by unit tests on a stand-in for Chrome's `runtime`, and the done-check stays. Taken, and kept, as the owner answered on 22 December 2026. | A unit test can name any sender, a stranger too. Loading the extension in a test is `shell`'s. | End-to-end tests of this module's own: a second build beside WXT's. |
| The tells are left for the slice that names the first. Taken, and kept, as the owner answered on 22 December 2026. | The list has none: which tab a tell goes to, and who may tell, would be guesses today. | Designing `tell` and its listener now. |
| The letters of a `name` are a to z, large and small. Taken, for review, on 2026-12-23. | An address takes other letters in a second spelling, and an id made by code needs none. | The letters of every language: two names that look the same could differ. |
| A check cannot be run outside the door. Taken, for review, on 2026-12-23. | Nobody needs it yet, and the narrower face can be widened later. `store`'s wish for it is a line in `docs/QUEUE.md`. | Giving out the function that runs one. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and who may use what.
- [types.md](types.md): the list, the result, the reason and plain
  data, which the door checks at run time; also the pattern for a
  test that runs the type check.
- [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L23 for why
  the door is, L2 for the first turn, L3 for why nothing is retried.
- [PLAN.md, Decisions](../PLAN.md#decisions): D13 for what must not
  cross, D12 for why Whatnot's addresses are not known yet, D19 for
  why no library checks the shapes.
- [RULES.md](../RULES.md) and
  [eslint.config.js](../../eslint.config.js): `LISTENER_SYNTAX` is
  the four names kept for this module, and `NETWORK` the three
  modules that may call out.
- [tools/checks/manifest.mjs](../../tools/checks/manifest.mjs):
  refuses a manifest that lets another page or extension connect.
- [shell.md](shell.md): calls `open`, says which addresses are a
  seller page, and is where the door is proved on Chromium.
- [src/router/index.ts](../../src/router/index.ts): the face, which
  ties the door and the way to it to the list in `types`.
  [door.ts](../../src/router/door.ts): the four questions and the
  answer. [sender.ts](../../src/router/sender.ts): who may ask.
  [checks.ts](../../src/router/checks.ts): the forms. A tenth would
  be a function there.
  [way.ts](../../src/router/way.ts): the asker's side.
  [list.ts](../../src/router/list.ts): the types that any list of
  kinds shares, and the door's own reasons.
- [src/router/stand-ins.testing.ts](../../src/router/stand-ins.testing.ts):
  the stand-in for Chrome's `runtime`, the senders and the tests'
  own list. It is this module's own, as
  [type-check.testing.ts](../../src/router/type-check.testing.ts)
  is: no other may import them. WXT's own stand-in names an empty
  sender, so it is not used.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Built on 2026-12-23, in one build slice after the design of
2026-12-17. What both settled is in the sections above. The built
door was also tried by hand on Chromium 159, on a made-up page at a
whatnot.com address: a page that moved to a seller page, an inner
frame, an own page and an answerer that failed each got the answer
that Behaviour says.
