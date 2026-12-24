---
module: types
state: built
approved: 2026-12-16
kind: library
phase: 1
order: 1
depends: []
files: [src/types/**, e2e/types/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/types/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of types", size: S, state: landed}
  - {id: 2, kind: build, title: "the result, the messages and the events", size: S, state: landed}
---

# types: the shared types every part speaks in

## 1. Purpose

The words the parts use with each other: a result that is either the answer or a reason, the messages between the page's script and the background part, and the events a page reader gives out. It holds no behaviour of its own and reads nothing.

## 2. Behaviour

A library of types and nothing else. It has no state, does nothing
at run time, and shows a person nothing: a reason carries no words
for the seller, and the module that shows one chooses its words in
its own design. What it does is done at the type check, which
refuses code that breaks one of the project's promises.

| Word | What it is | What the type check refuses |
|---|---|---|
| Result | What anything that can fail gives back (ARCHITECTURE.md, "How it reports a failure"): the answer, or a reason. Never both, never neither. Each result names the reasons it can fail with. | Reading the answer before checking that it is one. Reading the reason of a success. |
| Reason | Why it failed: a `kind` from the closed list its module names and, where the kind needs them, facts: a number, a yes or no, a name from a closed list. A kind and a name begin with a small letter. It does not repeat what was asked, which the asker has. | A reason made with free text in it (D13, D15). A sealed secret in one. |
| Plain data | What may cross between the parts: text, numbers, yes or no, nothing, and lists and records of these. It is what Chrome carries whole between the page's script and the background part, and what an item of `store` holds, which is never nothing. | A function, a piece of a page or a sealed secret, wherever plain data is asked for. |
| Sealed secret | The one form in which a token, a key or a password is handed around the background part (D13). It is neither text nor plain data. `secrets` alone seals one and opens one. | A sealed secret in a message, an answer, a reason or an event, or where text is asked for. |
| Message | One of a closed list, in two halves. An ask goes from the page's script, or from one of the helper's own pages, to the background part, and always gets an answer, which is a result. A tell goes from the background part to the page's script and gets none: the page may be gone, and the background part asleep before an answer came (L2). | A message of a kind that is not on the list. A `switch` that must give a value back for each kind, and leaves one out. A kind put on the list with something in it that is not plain data. |
| Event | What a page reader gives out: a `kind` from that reader's own closed list, and plain data. | An event with a piece of Whatnot's page in it, or a function (L1). A kind that is any text. |

**The list of messages.** A kind is named `<module>.<what>`, after
the module that answers the ask or sends the tell: `shell.hello`.
The kinds that stand on it are in the code alone (Map): asks of
`shell` and of `store`, and no tell yet. A module whose design names
a new kind puts it on the list in the slice that builds its answer:
what it asks, what it answers, and the reasons it can give. The list
is this module's face, so that slice changes `src/types/`, and CI
then runs this module's done-check as well. A kind keeps its meaning
for good: one that is no longer sent is taken off in the slice that
takes its answer out. On the list, `null` stands for nothing asked,
answered or told.

**A kind may grow.** `store` answers for every module that keeps
something, by two kinds: `store.read` and `store.save`. The slice
that opens an item of `store` to the outside adds to those two lines
and puts no new kind on the list; what it adds is in
[store.md](store.md#3-interface). A value that both lines hold is
named once above the list, for them alone, and is not exported:
`screen.look`, the first item opened, went in that way.

**The events.** This module gives the shape alone. Which events a
page reader gives out is that reader's own design, written once
Whatnot's page has been seen (D12).

**What the type check cannot hold.**

- A message that arrives at run time is whatever was sent. These
  types say what it should be, and `router` checks what it is (L23).
- A `switch` over the kinds that only acts, and gives nothing back,
  passes the type check with a kind left out. Lint refuses that one,
  and names the kind.
- A result that is called for and thrown away unread passes the type
  check. Lint refuses an unhandled promise and no more than that:
  the gap is a line in `docs/QUEUE.md`.
- A value put together elsewhere, of a wider type, may hold a field
  that the message's type does not name, a sealed secret among them:
  the type check refuses an extra field only where the message is
  written out. For an ask, `router` refuses the extra field when it
  arrives. For an answer, a reason or a tell nothing does, and
  `docs/QUEUE.md` asks the design of `secrets` for a seal that holds
  nothing when it is copied.
- A number that is none, or one without end, is a number to the type
  check, and so passes as plain data. Chrome carries it as nothing.
  For an ask, `router` refuses it when it arrives, unless the field
  may also hold nothing: it then reads as that. For an answer or a
  tell nothing refuses it, and nor does a `save` of `store`'s in the
  background part: a number that is none is then lost
  ([store.md](store.md#2-behaviour)).
- An answer goes by its kind, not by what was asked. Where
  `store.read` can be asked for two items, its answer is typed as
  the value of either. `askRead` of `store` gives the asked item's
  own, and is the way to ask.
- A text built with `as const` around a free text, and beginning
  with a small letter, passes as a name in a reason of no named kind
  and in the declaration of one. Nobody writes that by accident: a
  text built the usual way is refused.
- A module that may open a secret could copy its value into a text.
  Lint lets only the background part's modules and the settings
  page import `secrets`, and for the rest the prose rule of RULES.md
  stands.

## 3. Interface

Its face is [src/types/index.ts](../../src/types/index.ts). It
exports types alone: every name below, and no other.

```ts
type Result<T, R extends Reason>  // { ok: true, value: T } or { ok: false, reason: R }
type Reason                       // { kind } and facts; what any module's reason fits
type Wire                         // plain data
type Secret                       // a sealed secret: no field of it can be read
type AskKind                      // the names on the list of asks
type TellKind                     // the names on the list of tells
type Ask<K extends AskKind>       // { kind: K } and what that kind asks
type Answer<K extends AskKind>    // Result<what K answers, the reasons K names>
type Tell<K extends TellKind>     // { kind: K } and what that kind tells
type Message                      // any ask or any tell
type PageEvent<Kind, Data>        // { kind: Kind } and Data, a record of plain data
```

- A result is written out as it is, `{ ok: true, value }` or
  `{ ok: false, reason }`. There is no function to make one, and no
  default for `R`.
- What is handed to these is declared with `type`, not `interface`:
  the type check never takes an interface as plain data or as a
  reason.
- `Ask`, `Answer` and `Tell` with a kind named are that one kind's.
  `Ask` and `Tell` with none are every kind on their half of the
  list, which is what a `switch` runs over.
- `Answer` holds what the answering module says. The door's own
  reasons, that no answer came or that the message was refused, are
  `router`'s to name and to add.
- Who may send each ask, and the check of a message's shape at run
  time, are `router`'s too.
- How a `Secret` is sealed and opened is the design of `secrets`.
  Here it is a type that nothing else fits.

## 4. Acceptance

Each line is proved by unit tests under a heading with the line's
number. Lines 1 to 5 run the type check on a small piece of code and
name the refusal they expect, or see none.
`src/types/type-check.testing.ts` runs the type check. No test
names the kinds of message by hand: it reads them from the list, so
that a kind another module's slice adds needs no change to this
module's tests.

1. A result is either an answer or a reason. Code that reads the answer without first checking that it is one does not pass the type check, and nor does code that reads the reason of a success. Code that checks first passes. Proved by a test of each of the three, in `src/types/types.test.ts`.
2. Every message between the page's script and the background part is one of a closed list. A function that gives a value back for each kind of message, by a `switch` that names every one, passes the type check. The same function with one kind left out does not, whichever kind it is, and nor does one that names a kind that is not on the list. Proved by a test of each of the three, on the list as it stands, in `src/types/types.test.ts`.
3. A message has no place for a secret (D13). Code that puts a sealed secret into a message, an answer or a reason does not pass the type check, and nor does code that uses one as text. A kind put on the list with a sealed secret in what it asks, answers or tells does not pass either. Proved by a test of each, in `src/types/types.test.ts`.
4. A reason has no place for free text (D13, D15). Code that makes a reason with a text in it that is not from a closed list does not pass the type check. A reason of a kind, a number and a name from a closed list passes. Proved by a test of both, in `src/types/types.test.ts`.
5. An event has no place for a piece of Whatnot's page (L1). An event declared with an element or a function in it does not pass the type check. One of text, numbers and names passes. Proved by a test of each, in `src/types/types.test.ts`.
6. It holds no behaviour: `@/types` gives nothing at run time. Proved by a test that imports it and finds nothing exported, in `src/types/types.test.ts`.

## 5. Decisions

Each was taken by a helper: the last three by the one that built the
module, on 2026-12-23, the others by the one that designed it, on
2026-12-16. None changes what a person types or sees, and each can
be undone later.

| Decision | Why | What else was considered |
|---|---|---|
| The module is types alone: nothing of it runs, and a result is written out as it is. Taken, and kept, as the owner answered on 22 December 2026. | The Purpose. Nothing of it is carried into Whatnot's page (D1), and a result has one way to be written. | Two small functions that make a result: shorter to write, but behaviour, and a second way to say the same thing. |
| A result is told apart by `ok`, and holds `value` or `reason`. Taken, and kept, as the owner answered on 22 December 2026. | The type check then refuses a read before the check. It is plain data, so the same shape is the answer to an ask. A class with methods would not cross between the parts. | A failure that is thrown: ARCHITECTURE.md forbids a throw into Whatnot's page, and the type check cannot see one. |
| A reason is a kind and facts, with no free text and no words for the seller, and each result names the reasons it can fail with. Taken, and kept, as the owner answered on 22 December 2026. | A free text is where the far side's error message, a stranger's words or a secret would ride along (D13, D15), and no log exists to read it in (D17). The words a seller reads are the showing module's and the owner's. With its reasons named, a `switch` over what can go wrong is checked as one over the messages is. One list of reasons for the whole project would be too coarse: "OBS is closed" and "the password is wrong" are told apart by those who know OBS. | A text on every reason that says what went wrong: handy in a test, and the very leak D13 names. |
| The messages are one closed list, kept here, in two halves: asks, which are answered, and tells, which are not. A kind is named for its module, and that module's slice adds it. Taken, and kept, as the owner answered on 22 December 2026. | `router` refuses what is not on "the closed list in `types`", so the list has one home and can be read whole. The halves let each door refuse the other's kind. A tell has no answer, since nobody may be awake to take it (L2). | Each module keeping its own messages, merged into one type: any file could then add to the list, and it would be closed nowhere. |
| The list starts with one ask, `shell.hello`, and no tell. Taken, and kept, as the owner answered on 22 December 2026. | The list, the door and the background part's waking can then be built and proved before any part has something to ask (`router` line 2, `shell` line 3). `shell`'s design keeps the kind. | A list that starts empty, until the design of `store` names the first kind: nothing real for line 2 to be proved on until then. |
| What crosses between the parts is plain data, and a secret is sealed: a type that is neither text nor plain data. Taken, and kept, as the owner answered on 22 December 2026. | D13 becomes something the type check holds, for a message, an answer, a reason and an event alike, where RULES.md has prose only. | A secret as marked text, with the prose rule to guard it: still text, so it fits any text a message holds, and nothing catches a slip. |
| Of the events this module gives the shape, and each page reader names its own. An event is plain data. Taken, and kept, as the owner answered on 22 December 2026. | The readers are not designed, and Whatnot's page is not seen before the first capture (D12). An element handed to a feature could be pressed there, past `page-*` and `action-guard`, where lint's rule (L1) no longer sees it. | Every page reader's events listed here, as the messages are: guesses today. |
| A line that says "does not pass the type check" is proved by a unit test that runs the type check itself. Taken, and kept, as the owner answered on 22 December 2026. | The done-check then proves the whole module alone. The comment that expects a type error is one lint bans (D19), and rightly. | Vitest's own type tests: the test runner's settings would change (D19), and the done-check would not run them. |
| A kind of reason or event, and a name in a reason, begins with a small letter. Taken, for review, on 2026-12-23. | It is how the type check tells a name written in the code from a text known only at run time, in one type that every reason fits. All the names designed so far do. | A check of each reason's own type: it cannot hold a reason of no named kind, and its refusals are hard to read. |
| On the list, `null` stands for nothing asked or told, as it does for nothing answered. Taken, for review, on 2026-12-23. | One word for nothing. An ask of nothing is then its kind alone. | An empty record: lint refuses it, as it lets nearly anything through. |
| An event's kind that is any text is refused. Taken, for review, on 2026-12-23. | The kinds are the reader's own closed list, so a `switch` over them can be checked. | Leaving it to each reader's design. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, which the result serves, and who may
  use what.
- [PLAN.md, Decisions](../PLAN.md#decisions): D13, D15 and D17 for
  what a message, a reason and an event must never hold; D19 for
  why no check is switched off in a test.
- [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1 for the
  events, L2 for why a tell has no answer, L23 for the door.
- [router.md](router.md): checks at run time what these types only
  promise, says who may send each ask, and names the door's own
  reasons.
- [store.md](store.md): answers two of the asks, says what a slice
  that opens an item adds to them, and keeps plain data alone. For
  this module two parts of it are enough: "From outside the
  background part" and Interface.
- [secrets.md](secrets.md): seals and opens a `Secret`.
- [RULES.md](../RULES.md) and
  [eslint.config.js](../../eslint.config.js): the lint rules that
  stand beside these types. An unhandled promise, a `switch` that
  misses a case, who imports `secrets`, a secret used in a text
  template, and the ban on the comments that switch the type check
  off.
- [src/types/type-check.testing.ts](../../src/types/type-check.testing.ts):
  the pattern for a test that runs the type check, and for reading
  the kinds from the list. It is this module's own: no other may
  import it.
- [tsconfig.json](../../tsconfig.json): the strict settings the
  tests' pieces of code are checked under.
- [src/types/index.ts](../../src/types/index.ts): the face, and the
  list of messages, where a slice adds its kind.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Built on 2026-12-23, in one build slice after the design of
2026-12-16. What both settled is in the sections above. Looked over
on 2026-12-23, after `store` put its two kinds on the list, and on
2026-12-24, after `screen` opened the first item in them.
