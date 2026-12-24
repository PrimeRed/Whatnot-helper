---
module: store
state: built
approved: 2026-12-17
kind: background
phase: 1
order: 4
depends: [types, router]
files: [src/store/**, e2e/store/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/store/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of store", size: S, state: landed}
  - {id: 2, kind: build, title: "saving and reading, closed to the page's script", size: M, state: landed}
  - {id: 3, kind: build, title: "the page's script gets the asks alone, not the code that opens the storage", size: S, state: landed}
---

# store: settings and state, behind the background part

## 1. Purpose

Keeps what must outlive a reload, such as settings and the last-used auction settings, in the seller's own browser and nowhere else (D3). The page's script reaches it only by message. It keeps no secret, which is `secrets`' job, and never saves chat (D17).

## 2. Behaviour

A service of the background part. It shows a person nothing: a
failure is a reason, and the module that shows one chooses its
words. Every read goes to the browser's storage, and one thing
alone is held in memory: that Chrome agreed to the closing, for as
long as a waking lasts (L2). "Tried" in this doc means on Chromium
158, before the module was written; that the page's script is
refused once `shut` was called, and what a save over the limit does,
were tried again on 159 with the built module.

**The list.** What is kept is a closed list of items, which is this
module's face as the list of messages is that of `types`. An item is
named `<module>.<what>`, after the module whose it is, and its line
on the list says:

| Of an item | What its line says |
|---|---|
| Its value | Plain data, as `types` has it, and never nothing. It is one whole: a save replaces it all, and the later of two stands. |
| `start` | What a read gives before anything was saved. |
| `version` | A whole number from 1, raised in the slice that changes the value's shape. |
| `renew` | From version 2: is handed what an older version kept, and that version, and makes today's value of it or gives nothing. |
| Who reaches it | It is inside, the background part's alone (`open: false`), or open. An open item is read by the page's script and by the helper's own pages alike, and saved by those its line names in `savedBy`: `page`, `own`, both or neither. Neither word has a default. |
| `check` | Of an item that someone outside may save: the door's check of its value, made of `router`'s forms. |

One item is this module's own, and inside: `store.tidied`, the
helper's version that last tidied. The others stand in the code
alone (Map), and what each holds is in its own module's doc:
`screen.look` was the first ([screen.md](screen.md#data-and-state)).
A module whose design keeps something adds its line in the slice
that builds what keeps it, and takes the line out in the slice that
takes that out. No item holds a secret: a sealed one is no plain
data, and the type check refuses it.

**In the background part.** Each gives a result, and never throws.

| Operation | Takes | What it does |
|---|---|---|
| `shut` | nothing | Closes the browser's storage to the page's script, then tidies. Fails with `failed`. |
| `read` | an item | Gives its value: see "A read". Fails with `failed`. |
| `save` | an item, a value | Keeps the value, at today's version, in the place of what was there. Fails with `failed`. |

**Closed to the page's script.** `shut` asks Chrome to let only the
extension's trusted parts, the background part and its own pages,
reach the local area, where everything is kept. It is open to the
page's script until that is asked, which was tried: once closed,
every call of the page's script was refused, it could not open the
area again, and it heard nothing of a change. The closing held when
the background part was stopped, when the browser restarted and when
a newer version started. `shell` calls `shut` in the background
part's first turn, each time it starts. `read` and `save` do not
lean on that: each first sees that the closing was asked in this
waking, asks it where it was not, and goes on once Chrome agreed.
Where Chrome does not agree, they give `failed`, and the area is
neither read nor written. A refusal is not held: the next call asks
for the closing again. The synced area is never named, and so stays
as Chrome has it: open to the page's script, and empty
(`docs/QUEUE.md`).

**A read** never writes. What it gives goes by what the area holds
for the item:

| The area holds | A read gives |
|---|---|
| nothing | `start` |
| a value of today's version | that value |
| a value of an older version | what `renew` makes of it. With no `renew`, or where it gives nothing or throws: `start` |
| a value of a newer version, or what is no version and value | `start` |

No shape is checked on the way back: the version says what a value
is, and only this module writes its keys. A `renew` that throws has
a fault of its own, and the error is handed to the browser, as an
uncaught one of the background part. A `start` is given as a copy.
An older value stays as it lies until the next save, so a `renew`
takes every older version its module still honours.

**Tidying.** `shut` reads `store.tidied`. Where it is not the
version of the helper that runs, older or newer, it removes each
key of its own that names no item on the list, and then keeps this
version there. A key of another's is never touched, and the area is
never cleared whole: `secrets` keeps its own beside. Where the
closing or the tidying fails, `shut` gives `failed`, and the tidying
is tried again at the next start.

**From outside the background part.** The page's script and the
helper's own pages reach an open item by two asks, which this
module answers and which are on the list in `types`:

| Kind | From | Asks | Answers | Reasons |
|---|---|---|---|---|
| `store.read` | `page`, `own` | `item`: the name of an open item | that item's value, as a read gives it | `denied`, `failed` |
| `store.save` | `page`, `own` | a field for each item that someone outside may save, named as the item: its new value, or nothing to leave it as it is | nothing | `denied`, `failed` |

The door checks both with `router`'s forms: the name with `oneOf`,
and each value with its item's `check`, so every text and list that
comes in has its cap. A save is all or nothing: where it names an
item that its sender may not save, the answer is `denied` and none
of it is kept. A read of an item that is not open is `denied` too,
should the door and the list ever be out of step. `askRead` and
`askSave` send those asks through `router`'s `ask`, one item to a
call, and pass its answer on with the door's own reasons among
them. A reason brings no value, and no `start` either: what a part
goes by then is its own design's to say. A save that names no item
is answered without a call of the area.

**What goes into the page's script.** A part of it that imports
`askRead` or `askSave` takes along what that one uses, `ask` among
it, the items' checks, and with `askSave` the whole list, which holds
no secret. The code that opens the storage stays out (D13), and comes
only with what uses it: `shut`, `read`, `save` and `entries`. The face
puts `entries` together as it is loaded, and the build keeps whatever
is run then, so `entries` is marked for the build as a call that may
be left out where nobody uses what it gives. Beside it only the
items' checks are put together at the load, and they reach no
storage.

**What Chrome does with a value** was tried. Plain data came back
as it went in. A date came back as an empty record, and a number
that is none, a function and a field holding `undefined` were gone.
The local area takes 10,485,760 bytes: a save over that was
refused, and what was there stayed. That is `failed` like any
other refusal, and no text of Chrome's crosses.

**What it leaves to others.**

- `shell`: asking for `storage` in the manifest, which shows a
  seller no warning; calling `shut` in the first turn; and putting
  `entries` into the door's table.
- The item's module: what the item holds and for how long (D3). No
  item holds what a stranger wrote, a viewer's name or a line of
  chat (D15, D17): the store cannot tell a seller's words from a
  stranger's, and no check holds it (`docs/QUEUE.md`).
- `secrets`: keeping the secrets, in the same area under keys of
  its own. The closing serves both.
- `router`: what the door does with `entries`. Its forms are proved
  there, and the type check holds each check to its kind.
- The links out: that none builds an address from an item the
  page's script may save ([router.md](router.md)).
- Word of a change. A part that is open while another saves keeps
  what it read, and its own next save puts the whole item back as it
  knows it: of the three choices that `screen.look` holds, a save in
  one tab can undo one made in another. A tell needs `router`'s door
  for tells, and both are lines in `docs/QUEUE.md`.
- An area in memory alone, for what must never reach the disk:
  nothing asks for one yet (`docs/QUEUE.md`).

## 3. Interface

Its face is [src/store/index.ts](../../src/store/index.ts). It
exports every name below, and no other; `Item` to `Denied` are types.

```ts
type Item                         // the names on the list
type OpenItem                     // those the outside may read
type SavedOutside                 // those of them someone outside may save
type Kept<I extends Item>         // that item's value
type Failed = { kind: 'failed' }  // Chrome refused, or would not close
type Denied = { kind: 'denied' }  // not this asker's to read or save

// In the background part.
function shut(): Promise<Result<null, Failed>>
function read<I extends Item>(item: I): Promise<Result<Kept<I>, Failed>>
function save<I extends Item>(item: I, value: Kept<I>): Promise<Result<null, Failed>>
const entries: { 'store.read': Entry<'store.read'>; 'store.save': Entry<'store.save'> }

// In the page's script and the helper's own pages.
function askRead<I extends OpenItem>(item: I): Promise<Result<Kept<I>, Failed | Denied | Refusal>>
function askSave<I extends SavedOutside>(item: I, value: Kept<I>): Promise<Result<null, Failed | Denied | Refusal>>
```

- `Result` is `types`'; `Entry`, `Refusal` and the forms are
  `router`'s.
- The list is [src/store/items.ts](../../src/store/items.ts): what
  each item holds in `Values`, and its line in `ITEMS`. A line is
  `{ version, start, renew?, open, savedBy, check }`: an inside item
  has no `savedBy`, and one that nobody outside saves has
  `savedBy: []` and no `check`.
- An open item's shape is written twice, on its line here and in
  the two kinds in `types`, by the slice that adds it: its name in
  what `store.read` asks and its value in what that answers, and in
  what `store.save` asks a field with its value or `null`, where
  someone outside may save it. Where both kinds hold the value, its
  shape is named once there ([types.md](types.md#2-behaviour)). The
  type check holds the two together at `entries` (line 7).
- The module is made for any list of items, and what it exports is
  that for the project's list. Its tests use lists of their own, so
  an item that another module's slice adds changes no test here.
- There is one face for the page's script and the background part.
  What each takes into its bundle is what it uses (Behaviour).
- An answerer is a plain function, and a test calls it as one. A
  test of a module that keeps something calls `read` and `save` on
  WXT's stand-in for the area, and gives its own for the closing,
  which that lacks (Map): without one, each gives `failed`. A test
  of code that asks gives a stand-in for `ask`.
- Of the browser's storage it names `chrome.storage.local` alone.
  It sets no listener and no timer.

## Data and state

All of it lies in Chrome's local area for the extension: on the
seller's computer, not encrypted (L19), never synced (D17), and
removed by Chrome with the helper.

| Key | Holds |
|---|---|
| `item:` and the item's name, for each item that was saved | a record of `version` and `value` |
| `item:store.tidied`, one of those | the helper's version that last tidied |
| any other key | not this module's: it neither reads nor removes it |

Nothing is kept in the synced area, in the area Chrome holds in
memory, or in the page's own storage, which lint refuses
everywhere. In a variable it holds alone that Chrome agreed to the
closing, which is asked anew in each waking.

## 4. Acceptance

Each line is proved by unit tests in `src/store/`, on lists of
their own, under a heading with the line's number. A test runs on
WXT's in-memory stand-in for the local area, with stand-ins of its
own for what that lacks, the closing and the list of keys, and each
call is recorded. What only Chrome can show was tried by hand. It is
proved end to end where the extension is first loaded in a test:
[shell.md](shell.md), acceptance line 7.

1. What is saved is there after the browser restarts. After a `save`, a `read` from a copy of the module loaded afresh, with nothing carried over but the area, gives the value: a restart and the background part's sleep (L2) both leave the module nothing but the area. An item never saved reads as its `start`, and one saved twice as the later value. Where the area's call fails, `read` and `save` each give `failed` with none of Chrome's text, nothing is thrown, and a save that failed leaves what was there. Proved by a test of each, in `src/store/restart.test.ts`.
2. The script in Whatnot's page cannot read the browser's storage itself (D13). `shut` asks Chrome to close the local area to all but trusted parts. A `read` or `save` with no `shut` before it asks the same first, and touches the area only once Chrome agreed; after a `shut` that Chrome agreed to, it does not ask again. Where Chrome refuses, `shut`, `read` and `save` each give `failed`, and the area is neither read nor written; the next call asks again. `askRead` and `askSave` call nothing of the browser's storage: each sends one ask. Proved by a test of each, in `src/store/closed.test.ts`; that Chrome then refuses the page's script was tried by hand.
3. Nothing is synced to a Google account (D17). Through every operation of this module, the closing, a read, a save, a tidying and both answerers, the synced area and the area in memory get no call at all, and all that was saved is found in the local area. Proved by a test, in `src/store/closed.test.ts`, on stand-ins that record each call, and held after every test of lines 1 to 6.
4. A value saved by an older version is still read, or is put right, after an update. For an item at version 2: a value kept at version 1 reads as what `renew` makes of it, and the read writes nothing. It reads as `start` where `renew` gives nothing or throws, the error then reaching the `error` event of the background part's own world, where the item has no `renew`, where the version kept is newer than the list's, and where what is kept is no version and value. A save after any of these stands, at today's version. Proved by a test of each, in `src/store/renew.test.ts`.
5. What is no longer on the list is removed after an update, and nothing else. With `store.tidied` at another version than the helper's, or never saved, `shut` removes each `item:` key that names no item on the list, leaves the listed items and every key of another's as they were, and then holds the helper's version. With `store.tidied` at the helper's version it asks for no list of keys and removes nothing. Where the removing fails it gives `failed`, and `store.tidied` stays as it was. Proved by a test of each, in `src/store/tidy.test.ts`.
6. From outside, an item is saved only by whom its line names, and all or nothing. `entries` names `page` and `own`, and no other, for each of the two kinds. The answerer of `store.save` keeps each value that came, and leaves an item whose field holds nothing as it was. For a save from `page` that names an item only `own` may save, it answers `denied` and keeps none of it, another item of the same save among it; the same save from `own` is kept. The answerer of `store.read` gives an open item's value as `read` does, and `denied` for an item that is inside. `askRead` and `askSave` give the answer as it came, the door's `refused` and `unanswered` among it, and never throw. Through the door that `router` opens, a value goes there and back, and one that its item's `check` does not let through is refused with `shape`. Proved by a test of each, in `src/store/outside.test.ts`.
7. The type check holds the list. A list passes with an inside item and open ones, each fitting. It does not pass with a value that is no plain data, a function or a sealed secret among them, or that may be nothing; with a `start` or a `renew` of another shape than the value; with an item that someone outside may save and no `check`, or a `check` wider than its value; or with open items other than those the two kinds name. A `save` or `askSave` with a value of another item's shape does not pass, and nor does a `read` of a name that is not on the list, an `askRead` of an inside item, or an `askSave` of an item that nobody outside may save. Proved by a test of each, in `src/store/list.test.ts`, that runs the type check on the module's own face with a list and two kinds of the test's.
8. The page's script gets the asks and not the code that opens the storage (D13). Vite bundles, in memory, a piece of code that imports from this module's face and uses what it imported. With `askRead` alone, with `askSave` alone and with both, the bundle holds the ask's kind and nowhere names `chrome.storage`. With each of `shut`, `read`, `save` and `entries` it does name it, so that the words looked for are the build's own. Proved by a test of each, in `src/store/bundle.test.ts`, on the project's own list; the built helper is held to it by [shell.md](shell.md), acceptance line 7.

## 5. Decisions

Each was taken by a helper: the last by a look, and the two before
it by the one that built the module, all on 2026-12-23; the others
by the one that designed it, on 2026-12-17. The module shows a
person nothing, and each can be undone later.

| Decision | Why | What else was considered |
|---|---|---|
| What is kept is one closed list, kept here: each item named for its module, with its start, its version and who may save it. Taken, and kept, as the owner answered on 22 December 2026. | One place says all that the helper keeps on a seller's computer (D3), which the privacy notice must say too (L17). It is a sensitive path, so a new item gets a coder's look. | Any module keeping what it likes under a key of its own: nothing to read whole, and nothing to tidy by. |
| From outside, `store` answers two asks, and a save has a field for each item. Taken, and kept, as the owner answered on 22 December 2026. | ARCHITECTURE.md has a feature ask `store`. The door's forms check a record of known fields, so each value is checked at the door, with its caps. | One ask of a name and any value: no form lets through "any plain data", and `router` gives no way to run a check elsewhere. The value as text: it comes in unchecked. A kind for each item, or each module answering asks of its own: two kinds and two answerers for every item. |
| An open item is read by both askers, and who may save it is said for each, with no default. Taken, and kept, as the owner answered on 22 December 2026. | No secret is here, so a read costs nothing. A save can matter: what a link builds an address from must be `own`'s alone ([router.md](router.md)). | Who may read said for each item too: a second list to keep, for nothing yet. |
| `shut` closes the local area, and every read and save first sees that Chrome agreed. Where it did not, nothing is read or kept. The synced area is left as it is. Taken, and kept, as the owner answered on 22 December 2026. | Tried: the local area is open to the page's script by default (L19). Lint keeps the helper's own code from it; only the closing stops a script that was bent (D13). The build is to refuse synced storage anywhere (ARCHITECTURE.md), and a closing would name it. | Closing once, at install: a browser where it failed would stay open and nobody would know. Closing the synced area too, which is open on its own and which a bent script could write to (D17): tried, it works, and whether `store` may name it for that is a coder's to say (`docs/QUEUE.md`). |
| The helper's own pages go by message too, though Chrome would let them reach the area. Taken, and kept, as the owner answered on 22 December 2026. | One way in, through the door: the check of the shape and who may save hold for a page as for the script. | The own pages calling the area themselves: lint refuses it, and each item would have two ways in. |
| Each item lies under a key of its own with its version, and an older value is renewed when it is read. A read writes nothing. Taken, and kept, as the owner answered on 22 December 2026. | Nothing has to run before the first read after an update, and a sleep (L2) cannot leave a renewal half done. A save of one item rewrites that item alone. | One version for all, renewed in one run at the update: every read would wait for it. Everything under one key: two savers would lose each other's items. |
| After an update, what is no longer on the list is removed. Taken, and kept, as the owner answered on 22 December 2026. | Kept no longer than needed (D3): no code can read it again, and nothing else would ever remove it. | Leaving it until the helper is removed: an item dropped by mistake would then lose no seller's value. The list is a sensitive path, and an item leaves it in a slice that says so. |
| A save replaces the whole item, and the later of two stands. Taken, and kept, as the owner answered on 22 December 2026. | The items are small wholes, and no lock outlives the background part's sleep. | A change in place, read and written as one step. Two tabs that each save `screen.look` could use it, but the other tab would still show its old choice: word of a change mends both (What it leaves to others). |
| One reason, `failed`, for all that Chrome refuses, a full area among it. Taken, and kept, as the owner answered on 22 December 2026. | No module would do anything else for one than for the other, and no text of Chrome's crosses (D13). Settings and small state stay far under 10 MB. | A reason of its own for a full area. |
| Everything is kept for good, and nothing in memory alone. No word of a change is sent. Taken, and kept, as the owner answered on 22 December 2026. | Nothing asks for either yet. An item's line can later say where it lies, and a tell waits for `router`'s door for tells. | The area Chrome holds in memory, now, for what must not reach the disk (D17). A tell, now. |
| Where Chrome refused the closing, the next call asks again. Taken, for review, on 2026-12-23. | Nothing is touched until Chrome agrees, so asking again risks nothing, and one refusal does not cost the seller every setting until the next waking. | Holding the refusal for as long as the waking lasts: one failed call, and nothing is read or kept for that long. |
| A `renew` that throws counts as one that gives nothing, and its error goes to the browser. Taken, for review, on 2026-12-23. | A read never throws, and the item is usable at once. An error is never swallowed (ARCHITECTURE.md). | `failed`: it says that Chrome refused, and the item could not be read until something saved it anew. |
| One face stays, and `entries` is marked as a call that the build may leave out. Taken, for review, on 2026-12-23. | Tried on the built helper, with `screen`'s item on the list and both asks in the page's script: with the mark that script held none of the code that opens the storage, the background part's did, and the end-to-end tests of `shell` and `page-capture` passed. Without it `shell`'s test of its line 7 failed. Line 8 fails the day the mark is lost. | A second face: lint and `pnpm -s rules` let a module be imported by its `index.ts` alone, so both would be widened, which is a coder's (D19). A module of its own for the asks: it needs the list, which `store` would then give out whole. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and who may use the browser's storage.
- [types.md](types.md): the result, plain data, the sealed secret
  and the list of messages, with this module's two kinds; also the
  pattern for a test that runs the type check.
- [router.md](router.md): the forms, `Entry`, `ask` and the door's
  own reasons; "What it leaves to others" on addresses and tells.
- [PLAN.md, Decisions](../PLAN.md#decisions): D3, D13 and D17 for
  what is kept, where and closed to whom; D14 for the manifest.
- [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L2 for why
  nothing is held in memory, L19 for why the area is closed.
- [RULES.md](../RULES.md) and
  [eslint.config.js](../../eslint.config.js): `STORAGE` is the two
  modules that may name the browser's storage.
- [tools/checks/manifest.mjs](../../tools/checks/manifest.mjs):
  `PERMISSIONS` lets a manifest ask for `storage`.
- [secrets.md](secrets.md): keeps its own in the same area.
- [screen.md](screen.md): keeps the first open item, and is the
  pattern for a part that asks for one and saves it.
- "Data and state" of [quiet-chat.md](quiet-chat.md),
  [stop-all.md](stop-all.md), [run-sheet.md](run-sheet.md) and
  [show-log.md](show-log.md): the items designed and not yet built. A
  look at this module needs no more of those docs than that.
- [shell.md](shell.md): calls `shut`, fills the door's table, owns
  the manifest, and is where this is proved on Chromium.
- `wxt/testing/fake-browser`, in the installed WXT: its in-memory
  stand-in for Chrome. Of the local area `get`, `set`, `remove` and
  `clear` work, on the very value they were given, where Chrome
  copies it; `setAccessLevel`, `getKeys` and `getBytesInUse` throw
  until a test gives its own, and so does `runtime.getManifest`,
  which `shut` calls.
- [src/store/index.ts](../../src/store/index.ts): the face, which
  ties the rest to the project's list.
  [items.ts](../../src/store/items.ts): the list.
  [list.ts](../../src/store/list.ts): what a line has to be.
  [area.ts](../../src/store/area.ts): the closing, and the one place
  that names the browser's storage.
  [keep.ts](../../src/store/keep.ts): reading, saving and tidying.
  [answers.ts](../../src/store/answers.ts): the two entries.
  [asking.ts](../../src/store/asking.ts): the asker's side.
- [src/store/stand-ins.testing.ts](../../src/store/stand-ins.testing.ts)
  and [type-check.testing.ts](../../src/store/type-check.testing.ts):
  the tests' stand-in for Chrome, their own list, and the type check.
  They are this module's own: no other may import them.
- The shelf holds nothing for this module.

## 7. Open questions

None.

## 8. Built

Built on 2026-12-23, in two build slices after the design of
2026-12-17 and a look at it. What they settled is in the sections
above. Looked over on 2026-12-24, after `screen` opened the first
item: the design holds, and no code here had to change for it.
affects: types, screen
