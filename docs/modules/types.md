---
module: types
state: approved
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
  - {id: 2, kind: build, title: "the result, the messages and the events", size: S, state: todo}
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
| Reason | Why it failed: a `kind` from the closed list its module names and, where the kind needs them, facts: a number, a yes or no, a name from a closed list. It does not repeat what was asked, which the asker has. | A reason made with free text in it (D13, D15). A sealed secret in one. |
| Plain data | What may cross between the parts: text, numbers, yes or no, nothing, and lists and records of these. It is what Chrome carries whole between the page's script and the background part. | A function, a piece of a page or a sealed secret, wherever plain data is asked for. |
| Sealed secret | The one form in which a token, a key or a password is handed around the background part (D13). It is neither text nor plain data. `secrets` alone seals one and opens one. | A sealed secret in a message, an answer, a reason or an event, or where text is asked for. |
| Message | One of a closed list, in two halves. An ask goes from the page's script, or from one of the helper's own pages, to the background part, and always gets an answer, which is a result. A tell goes from the background part to the page's script and gets none: the page may be gone, and the background part asleep before an answer came (L2). | A message of a kind that is not on the list. A `switch` that must give a value back for each kind, and leaves one out. A kind put on the list with something in it that is not plain data. |
| Event | What a page reader gives out: a `kind` from that reader's own closed list, and plain data. | An event with a piece of Whatnot's page in it, or a function (L1). |

**The list of messages.** A kind is named `<module>.<what>`, after
the module that answers the ask or sends the tell: `shell.hello`.
The list starts with that one ask, which asks nothing and answers
nothing, and with no tell. A module whose design names a new kind
puts it on the list in the slice that builds its answer: what it
asks, what it answers, and the reasons it can give. The list is this
module's face, so that slice changes `src/types/`, and CI then runs
this module's done-check as well. A kind keeps its meaning for good:
one that is no longer sent is taken off in the slice that takes its
answer out.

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
- A module that may open a secret could copy its value into a text.
  Lint lets only the background part's modules and the settings
  page import `secrets`, and for the rest the prose rule of RULES.md
  stands.

## 3. Interface

Its face is `src/types/index.ts`, which the next slice writes. It
exports types alone, and the build links each name here to its
source.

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
type PageEvent<Kind, Data>        // { kind: Kind } and Data, which is plain data
```

- A result is written out as it is, `{ ok: true, value }` or
  `{ ok: false, reason }`. There is no function to make one, and no
  default for `R`.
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

Each line is proved by a unit test in `src/types/` that runs the
type check on a small piece of code and names the refusal it
expects, or sees none. The build names each test's file. No test
names the kinds of message by hand: it reads them from the list, so
that a kind another module's slice adds needs no change to this
module's tests.

1. A result is either an answer or a reason. Code that reads the answer without first checking that it is one does not pass the type check, and nor does code that reads the reason of a success. Code that checks first passes. Proved by a test of each of the three.
2. Every message between the page's script and the background part is one of a closed list. A function that gives a value back for each kind of message, by a `switch` that names every one, passes the type check. The same function with one kind left out does not, whichever kind it is, and nor does one that names a kind that is not on the list. Proved by a test of each of the three, on the list as it stands.
3. A message has no place for a secret (D13). Code that puts a sealed secret into a message, an answer or a reason does not pass the type check, and nor does code that uses one as text. A kind put on the list with a sealed secret in what it asks, answers or tells does not pass either. Proved by a test of each.
4. A reason has no place for free text (D13, D15). Code that makes a reason with a text in it that is not from a closed list does not pass the type check. A reason of a kind, a number and a name from a closed list passes. Proved by a test of both.
5. An event has no place for a piece of Whatnot's page (L1). An event declared with an element or a function in it does not pass the type check. One of text, numbers and names passes. Proved by a test of each.
6. It holds no behaviour: `@/types` gives nothing at run time. Proved by a test that imports it and finds nothing exported.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-16. None changes what a person types or sees, and each can
be undone later.

| Decision | Why | What else was considered |
|---|---|---|
| The module is types alone: nothing of it runs, and a result is written out as it is. Taken, and kept, as the owner answered on 22 December 2026. | The Purpose. Nothing of it is carried into Whatnot's page (D1), and a result has one way to be written. | Two small functions that make a result: shorter to write, but behaviour, and a second way to say the same thing. |
| A result is told apart by `ok`, and holds `value` or `reason`. Taken, and kept, as the owner answered on 22 December 2026. | The type check then refuses a read before the check. It is plain data, so the same shape is the answer to an ask. A class with methods would not cross between the parts. | A failure that is thrown: ARCHITECTURE.md forbids a throw into Whatnot's page, and the type check cannot see one. |
| A reason is a kind and facts, with no free text and no words for the seller, and each result names the reasons it can fail with. Taken, and kept, as the owner answered on 22 December 2026. | A free text is where the far side's error message, a stranger's words or a secret would ride along (D13, D15), and no log exists to read it in (D17). The words a seller reads are the showing module's and the owner's. With its reasons named, a `switch` over what can go wrong is checked as one over the messages is. One list of reasons for the whole project would be too coarse: "OBS is closed" and "the password is wrong" are told apart by those who know OBS. | A text on every reason that says what went wrong: handy in a test, and the very leak D13 names. |
| The messages are one closed list, kept here, in two halves: asks, which are answered, and tells, which are not. A kind is named for its module, and that module's slice adds it. Taken, and kept, as the owner answered on 22 December 2026. | `router` refuses what is not on "the closed list in `types`", so the list has one home and can be read whole. The halves let each door refuse the other's kind. A tell has no answer, since nobody may be awake to take it (L2). | Each module keeping its own messages, merged into one type: any file could then add to the list, and it would be closed nowhere. |
| The list starts with one ask, `shell.hello`, and no tell. Taken, and kept, as the owner answered on 22 December 2026. | The list, the door and the background part's waking can then be built and proved before any part has something to ask (`router` line 2, `shell` line 3). The design of `shell` may keep the kind or take it off. | A list that starts empty, until the design of `store` names the first kind: nothing real for line 2 to be proved on until then. |
| What crosses between the parts is plain data, and a secret is sealed: a type that is neither text nor plain data. Taken, and kept, as the owner answered on 22 December 2026. | D13 becomes something the type check holds, for a message, an answer, a reason and an event alike, where RULES.md has prose only. | A secret as marked text, with the prose rule to guard it: still text, so it fits any text a message holds, and nothing catches a slip. |
| Of the events this module gives the shape, and each page reader names its own. An event is plain data. Taken, and kept, as the owner answered on 22 December 2026. | The readers are not designed, and Whatnot's page is not seen before the first capture (D12). An element handed to a feature could be pressed there, past `page-*` and `action-guard`, where lint's rule (L1) no longer sees it. | Every page reader's events listed here, as the messages are: guesses today. |
| A line that says "does not pass the type check" is proved by a unit test that runs the type check itself. Taken, and kept, as the owner answered on 22 December 2026. | The done-check then proves the whole module alone. The comment that expects a type error is one lint bans (D19), and rightly. | Vitest's own type tests: the test runner's settings would change (D19), and the done-check would not run them. |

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
- [secrets.md](secrets.md): seals and opens a `Secret`.
- [RULES.md](../RULES.md) and
  [eslint.config.js](../../eslint.config.js): the lint rules that
  stand beside these types. An unhandled promise, a `switch` that
  misses a case, who imports `secrets`, a secret used in a text
  template, and the ban on the comments that switch the type check
  off.
- [tsconfig.json](../../tsconfig.json): the strict settings the
  tests' pieces of code are checked under.
- `src/types/index.ts`: the face, and the list of messages, once the
  next slice has written them.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

**1, the design of types (2026-12-16).** Every section written, from
ARCHITECTURE.md, the decisions of PLAN.md and the lessons; the shelf
holds nothing for this module. No code landed. Each refusal that
Acceptance names was first tried outside the repository, on
TypeScript 6.0.3 with the project's strict settings, and each held;
the type check of all the pieces together took under a second. So
was reading the kinds from the list itself, on a list of three and
on a list of one. Acceptance went from three draft lines to six: the
three were made observable, and lines 4 to 6 hold what the design
added. The done-check stays as it was. Three lines went to
`docs/QUEUE.md`: the unread result, that `secrets` will build on
this module, and that `shell.hello` waits for the design of `shell`.
