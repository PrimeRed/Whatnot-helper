---
module: shell
state: built
approved: 2026-12-22
kind: extension
phase: 1
order: 6
depends: [types, lifecycle, router, store, fake-whatnot]
files: [src/shell/**, e2e/shell/**, src/entrypoints/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/shell/ && pnpm -s e2e e2e/shell/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of shell", size: S, state: landed}
  - {id: 2, kind: build, title: "the extension loads on the seller page and nowhere else", size: M, state: landed}
  - {id: 3, kind: build, title: "its tests hold under the helper's screen, and with any item on `store`'s list", size: S, state: landed}
  - {id: 4, kind: build, title: "its tests hold with any kind on the door's list, and take what a later module adds to the manifest from one list", size: S, state: landed}
  - {id: 5, kind: build, title: "a show's code, given to the parts that go by it", size: S, state: landed}
---

# shell: the extension itself, on Whatnot's seller page

## 1. Purpose

The extension as Chrome loads it: its manifest, its script in Whatnot's seller live page, its background part. It starts the other parts and does nothing else. It asks for whatnot.com alone (D14) and runs nothing in Whatnot's own world.

## 2. Behaviour

Two starters and a manifest. It keeps nothing, finds nothing in
Whatnot's page, and has no words of its own for a person.

**The seller live page** is the page a seller runs a show from. Its
address is what the first open question settles, kept in one file,
`seller-page.ts`. Its `sellerPage` says whether an address is one: the
page's script starts by it, and the door lets a page in by it. One
show's page is one place, whatever follows `?` or `#`, and with or
without a `/` at its end. A page below a show's is no show's page.
Another show's is another place, and every other address is one place
together.

**A show's code** is the last part of that address, and tells one show
from the next. A part that goes by it, as `show-log` will, asks
`showOf`, and takes no address apart itself. It gets the code to the
letter, as the address has it.

**The page's script.** Chrome starts it in the top frame of every
page of `https://www.whatnot.com` that is loaded while the helper is
on, once the page stands, in the extension's own world. It calls
`lifecycle`'s `start` once, with the places above.

| When the page | The script |
|---|---|
| is at an address that is no seller live page | Starts nothing, asks nothing and changes nothing. All that is set is `lifecycle`'s own watch of the address. |
| comes to a seller live page, by a load or by a move | Starts each part on its list, in the list's order, with the place's life and the address. Then it asks `shell.hello`, once. |
| has its answer, the life still on | Marks the page: `on` where the door answered, `alone` where it refused or no answer came. |
| leaves the place, or the extension reloads | Nothing: `lifecycle` ends the life, and with it goes all that the parts set, and the mark. |

A part is a function that sets what it needs in the life it is
given. The parts are started whatever the answer is: one that needs
the background part gets `unanswered` itself, and does what its own
design has for that. A part that throws does not stop the rest: they are started
all the same, and the error is handed to the browser as an uncaught
one, which Whatnot's page does not see.

**The mark** is the attribute `data-whatnot-helper` on the page's
root element. By it a test, a coder and Whatnot's own page can tell
that the helper is on: nothing is built to hide it (D5, D16).
Whatnot's page throws out what it did not put there as it finishes
loading, so the script looks once a second and puts the mark back,
on the root of that moment. The mark is no reading of Whatnot's page
(L1): every page has its root. The name of any other mark of the helper's begins with this one's, as
`page-video`'s does: by that a saved copy leaves them all out
([page-capture](page-capture.md#2-behaviour)).

**The background part.** In its first turn, each time Chrome starts
it and before it waits for anything, it opens `router`'s door, with
the entry of every kind on the list in `types` and with
`sellerPage`, and calls `store`'s `shut`, which its entry file hands
in: the page's script holds no code that opens the storage (D13).
The background part holds nothing in memory (L2). Where `shut` fails
it does no more: each read and save asks the closing again, and
gives `failed` to its own asker.

**`shell.hello`** stays as `types` has it: it asks nothing and
answers nothing. Only the page's script may send it, and this
module answers it. It wakes the background part as a show's page
opens, and its answer says that the door takes this page for a
seller's.

**The manifest**, as this module has it. What a later module adds, by
a decision of the owner's, is on one list, `added` (Interface), and
comes on top of these rows:

| It has | It has not |
|---|---|
| Manifest V3, with the name and the version of the project's own files | a description, a picture, a button or a page of its own |
| at install, `https://www.whatnot.com/*` and no other host | a host or a permission to ask for later |
| the permission `storage`, which `store` needs, and no other | |
| one script for pages: every page of `https://www.whatnot.com`, the top frame, the extension's own world | a script in Whatnot's own world; a file that a page may load; a way in for another page or extension |
| a background part | |
| a policy for its own pages and background part: code from the helper's own files, and calls to them alone (`connect-src 'self'`) | a far side named in it |

Under that policy Chrome itself stops every fetch and every socket
of the background part to any other address, before it reaches the
network (tried). A link out names its far side there, in the slice
that builds the link.

**What a person sees** is nothing of this module's. Chrome lists the
helper as `Whatnot-helper`, with a letter for its picture, and has
its own words for what the helper may read. A page that was open
before the helper was installed, switched on or reloaded stays
without it until it is loaded again (tried).

**When the extension reloads**, as at an update, the copy of the
script in an open page is cut off. `lifecycle` ends its life within
a second: the parts and the mark leave, and Whatnot's own page
stands as it was, its video in its own box again (D10; tried from the
helper's screen and from Whatnot's own).
Chrome starts no new copy there (tried). The owner settled that it
then comes back by itself (the second open question). That is not
built yet (`docs/QUEUE.md`): until it is, nothing is said, and a
load brings the helper back.

**What WXT does on its own** in the page, before it calls the
script: it sends one event on the document, named with the helper's
id, and listens there for the same from a newer copy, for as long
as the page stands. Its message to the page's window is switched
off. The script uses none of it (L11).

**What it leaves to others.**

- What a part shows and does, and its words for a failure: the
  part's. Whether a show is live at that address: the page readers'
  (L5).
- The helper's own pages, the first of them `show-log`'s `Past
  shows`: each is its module's, among the entry points (Interface).
- A description, a picture and the least Chrome it runs on:
  `store-listing`, before the store (`docs/QUEUE.md`).

## 3. Interface

Its face is [src/shell/index.ts](../../src/shell/index.ts), and with
it the two lists: the page's parts in
[content.ts](../../src/entrypoints/content.ts) and the door's table
in [background.ts](../../src/entrypoints/background.ts), both in
`src/entrypoints/`. So far two parts are on the first, `screen` and
then `page-capture`'s button, and `store`'s entries alone are on the
second. `screen` stays first: a part that gives others their places
starts before them.

```ts
function sellerPage(address: URL): boolean

// The show's code as the address has it, or null where `sellerPage` says no.
function showOf(address: URL): string | null

// The page's script: called once, with the list of parts.
function startPage(parts: readonly PagePart[]): Stop
type PagePart = (life: Life, show: URL) => void

// The background part: called in its first turn, with every other module's entries and `store`'s `shut`.
function startBackground(others: Omit<Table, 'shell.hello'>, shut: () => Promise<unknown>): Close

// e2e/shell/added.ts: what later modules add to the manifest.
const added: readonly Added[]    // empty until the first of them
type Added = {
  by: string                     // the module
  decision: string               // the owner's, as `D14`
  adds:
    | { to: 'permissions' | 'optional_permissions' | 'host_permissions' | 'optional_host_permissions'; entry: string }   // one more on that list
    | { farSide: string }        // one more address after `connect-src`
    | { field: string; value: unknown }   // a field that is one module's alone
}

// e2e/shell/loaded.ts: for every end-to-end test that wants the helper loaded.
const built: string              // the folder that the build puts the helper in
function loaded(options?: { show?: Show; picture?: 1080 | 720; make?: Make; beside?: string }): Promise<Loaded>   // `beside`: a second extension's folder
type Loaded = {
  context: BrowserContext        // the built helper loaded, the fake attached, behind `nowhere`
  fake: Fake
  mark(page: Page): Locator      // the page's root element, which bears the mark
  inScript(page: Page, code: string): Promise<unknown>   // runs in the page's script's own world
  inBackground(code: string): Promise<unknown>           // runs in the background part, and wakes it
  sleep(): Promise<void>         // stops the background part, and sees it gone
  reload(): Promise<void>        // the extension reloads
  again(): Promise<Loaded>       // the browser restarts, with the same profile
  close(): Promise<void>
}
```

- `Life` and `Stop` are `lifecycle`'s; `Table` and `Close` are
  `router`'s; `Fake`, `Show` and `Make` are the fake's. `show`,
  `picture` and `make` go to the fake's `attach` as they are. Each
  `loaded` starts in a new, empty profile, which `again` keeps, and
  gives the helper with its background part running. A test closes
  what it loaded, and what `again` gave.
- `inScript` waits up to two seconds for a page's script, and then
  fails with "no world of the helper's script". What the code throws
  there, it throws too. The browser opens with an empty tab of its
  own, by which `loaded` watches the background part: a test opens
  its own tabs, and leaves that one open.
- A module adds its own line to one of the two lists, in the slice
  that builds what the line starts, as a kind goes onto the list in
  `types`. The type check holds the door's table to that list. Both
  files are sensitive paths.
- A line in the parts' list may be a call that gives the part, as
  `capture()` is. The call is made on every page of the host, before
  any address is looked at, so it sets and changes nothing: that is
  the part's to do, once it has its life.
- A part imports what it needs of another module from that module's
  face. Where that would close a ring of `depends`, the entry file
  hands it over in the call instead: so `page-capture`'s button gets
  its seat, which `content.ts` makes of `screen`'s `fill`, `notice`
  and `own` ([page-capture](page-capture.md#5-decisions)).
- A helper's own page is one more folder in `src/entrypoints/`, added
  by the module whose page it is: an `index.html`, whose name in the
  helper is the folder's, and the script it names, which does no more
  than start that module. It is a sensitive path too. Tried with a
  rough `past-shows`: it adds nothing to the manifest, the background
  part opens it in a tab with no permission more, its script's import of
  another module's face passes the checks, and the door does not take it
  for a show's page.
- What the manifest may ask for is in `wxt.config.ts`, the
  project's own file, and is D14's to widen. Once the owner has, the
  slice that needs the new thing adds it: there, to what
  `pnpm -s manifest` lets through, and as its own line on `added`,
  with its module and its decision. `added` is this module's face,
  as the two lists are: the test of line 2 stays exact, and nobody
  edits it. An entry that is there already, by the table or by
  another module's line, gets no second line: the manifest has it
  once. The first may be `log-store`'s `unlimitedStorage`
  ([its open question](log-store.md#7-open-questions)).
- A unit test of another module needs nothing of this one: it calls
  its part with a life of `lifecycle`'s. An end-to-end test imports
  `loaded` by its path, from
  [e2e/shell/loaded.ts](../../e2e/shell/loaded.ts).
- In a new profile the helper's screen comes to lie over the fake's
  live screen, and a click there does not reach the fake. An end-to-end
  test that presses something of the fake's own presses it by a script,
  with the element's own `click()`. The mark does not say that the
  helper's screen shows, which waits for an answer of its own: a test
  that needs it waits for `helperScreen`
  ([screen](screen.md#3-interface)).

## 4. Acceptance

Lines 1 to 7 are proved by end-to-end tests in `e2e/shell/`, on the
built extension in Playwright's own Chromium, through `loaded`;
lines 8 to 10 by unit tests in `src/shell/`, in jsdom, on the real
`lifecycle` and on stand-ins for Chrome's `runtime` and for `shut`.
A test reads the mark as any
attribute. It reaches the page's script through that script's own
world, which Chrome's debugging protocol lists under the helper's
id, and stops and wakes the background part through the same
protocol: Playwright's handle of it gives no answer while it sleeps.
Before a reload it turns developer mode on in its profile: without
it Chrome switches an unpacked extension off at its reload. The
fake's `addresses.live` has to be an address that `sellerPage`
takes, and `addresses.elsewhere` one it does not. The second
extension of line 6 is a made-up one, in `e2e/shell/stranger/`.

The tests hold with [screen](screen.md#4-acceptance) on the parts'
list and its item on `store`'s, and lean on neither:

- They follow the fake's link by a script's press: `follow` in
  `e2e/shell/with-helper.ts`.
- The unit test that each kind goes to its own module's entry stands
  on no shape that `store`'s list gives: its made-up entry brings a
  check of its own, by a cast, since that list types what the check
  may be.
- The test of line 5 sees too that no element of the helper's is left
  in the page after the reload, having seen one before it. It knows
  one by its shadow root: the fake has none.

They hold as well, with no edit, once another module adds a kind or
something to the manifest (tried with a rough kind of `log-store`'s
and with `unlimitedStorage`, and without them):

- The unit tests of line 10 hand `startBackground` the entries of
  `store` for every other module's, by one cast: the type check wants
  an entry of each kind on the list in `types`.
- The end-to-end test of line 2 holds the whole manifest to
  Behaviour's table with what `added` holds on top. Something in the
  manifest that is in neither fails it, and so does a line of `added`
  that the manifest lacks, or one that sets a field of the table's
  anew or one of the four lists whole. Two lines may add to one list of the manifest, or to the
  addresses after `connect-src`, and the order there says nothing. A
  test shows each, on a made-up manifest and list.

1. Loaded in Chrome, it starts on Whatnot's seller live page and on no other page. A tab that opens `addresses.live` gets the mark `on`. A tab that opens `addresses.elsewhere`, or another address of the host, has the script's world and no mark. A tab at a page of another host, which a route of the test's answers, has no world of the script. From the script's world on the live screen, a line that the show adds at a `to` is found in the page. With `loaded` told a make that the test wrote, an element that this make alone holds is found there too. Proved by a test of each, in `e2e/shell/where-it-starts.spec.ts`.
2. Its built manifest asks for whatnot.com alone (D14). The manifest that the build wrote is, row for row, as Behaviour's table has it. On Chromium, Whatnot's own world has no `chrome.runtime` to send by. A fetch of the background part to another address fails, and the fake's `refused` does not hold it, while a fetch of the helper's own manifest is answered. A socket of the background part to another address fails, and the background part gets Chrome's word that the policy stopped it: a `securitypolicyviolation` event that names `connect-src`. A fetch from the script's world to another host is found in `refused`. Proved by a test of each, in `e2e/shell/what-it-asks.spec.ts`.
3. After the background part has slept and woken, the page's script still gets its answers (L2). With the mark `on`, the test stops the background part and sees it gone. After a move to the other screen and back the mark is `on` again, and the background part runs. Proved by a test, in `e2e/shell/sleep.spec.ts`.
4. When Whatnot's page moves between its own screens without a reload, the extension starts and stops with the seller live page. From a load at the other screen: the link, Back and Forward each bring the mark `on` at the live screen and take it off at the other, while the fake is asked for no page. Proved by a test of each, in `e2e/shell/moves.spec.ts`.
5. After the extension reloads, nothing of the helper's own is left in the open page, and a load brings the helper back. With the mark `on`: after the reload the mark is gone, the script's world reads no id of the extension, and the mark stays off through a move away and back. After the page is loaded again the mark is `on`. Proved by a test, in `e2e/shell/reload.spec.ts`.
6. On Chromium, the door lets in the helper's own script on a seller page and nobody else. `shell.hello` sent from the script's world on the live screen is answered. Sent from the script's world on the other screen, it is `refused` with `sender`. A message that a second, made-up extension sends to the helper finds nobody listening. Proved by a test of each, in `e2e/shell/door.spec.ts`.
7. On Chromium, the storage is closed to the page's script and kept over a restart. After a start the area comes to hold `item:store.tidied` at the helper's version, and a read of the area from the script's world is refused. The built script of the page holds no code that opens the storage, and the background part's does. After `again`, a key that the test put there before is still there, and the read is still refused. In a next `loaded` that key is not there. Proved by a test of each, in `e2e/shell/storage.spec.ts`.
8. `sellerPage` takes a show's address and no other. It says yes to the address the first open question settles, with and without what follows `?` and `#`, and with a `/` at its end; and no to another path of the host, one below a show's among them, to the same path at another host, at `whatnot.com` without `www`, and by plain `http`. Two shows' addresses are two places, one show's with another `?` or `#` is one, and all other addresses are one. `showOf` gives the show's code, to the letter, for each address that `sellerPage` takes, the same one whatever follows `?` and `#` and with a `/` at the end, and `null` for each that it does not take. Proved by a test of each, in `src/shell/seller-page.test.ts`.
9. `startPage` starts the parts with the place, and marks the page. At a seller live address each part is called once, in the list's order, with a life and the address; one `shell.hello` is sent; and the mark is `on` for an answer, `alone` for `refused` and for `unanswered`. When one part throws, the others are still called, and the error reaches the `error` event of the script's own world, uncaught. At another address no part is called, nothing is sent and no mark is set. A move within one show calls nothing again. A move to another show ends the life and calls each part with a new one. After a move away the mark is gone, and so is what a part set through its life; an answer that comes after it sets no mark. Where the page takes the mark off, or puts a new root in place of the old one, the mark is back within a second, and still leaves with the life. Proved by a test of each, in `src/shell/page.test.ts`; a new root on Chromium too, in `e2e/shell/where-it-starts.spec.ts`.
10. `startBackground` has the door open and the closing asked by the time it returns. A `shell.hello` handed in at once, from the sender Chrome names for a seller page's script, is answered with nothing; the same from an own page is `refused` with `sender`; `shut` was called once. Where `shut` gives `failed`, nothing is thrown and the door stands. Proved by a test of each, in `src/shell/background.test.ts`.

## 5. Decisions

Each was taken by a helper, at the design on 2026-12-22, at a look
since, or, two of them, at the build on 2026-12-23. None changes
what a person types or reads, and each can be undone later.

| Decision | Why | What else was considered |
|---|---|---|
| The script is in every page of `https://www.whatnot.com`, and starts the parts on the seller live page alone. Taken, and kept, as the owner answered on 22 December 2026. | Line 4: a seller who comes to the show by a move never loads its address, and Chrome starts a script at a load alone. Chrome's warning at install is the same for one page of the host as for all. | A script for the show's address alone: it misses every seller who came by a move. A copy put in by the background part when a tab moves: more permissions (D14). |
| One show's page is one place, and all other addresses one. Taken, and kept, as the owner answered on 22 December 2026. | A change of what follows `?` must not lose the chat on screen ([lifecycle.md](lifecycle.md)), and the next show must not inherit the last one's. Elsewhere nothing is on, so nothing need start anew. | Every address a place of its own, `lifecycle`'s default. |
| The page bears a mark while the helper is on, which says whether the door answered. Taken, and kept, as the owner answered on 22 December 2026. | Starting must be seen before any part exists to show it: lines 1 to 5 are proved by a plain look at the page. It is one attribute on an element every page has, and hides nothing (D16). | A sign in the script's own world: only the debugging protocol reads it. An element of the helper's own: `screen`'s to make. |
| `shell.hello` stays, asks nothing, answers nothing, and is sent once at each start on a seller live page. The parts do not wait for it. Taken, and kept, as the owner answered on 22 December 2026. | It gives line 3 a real ask of the page's script before any part has one, and wakes the background part as the show opens (D1). `page-capture` needs no background part, and must not wait for one. | Taking it off the list: in phase 1 no ask of the page's script could then be answered. Starting the parts on its answer alone: where it fails, a line for the seller, in a module with no screen. |
| A part that throws does not stop the others. Taken, and kept, as the owner answered on 22 December 2026. | One part's fault must not take the seller's other controls with it (D10), and an error is never swallowed (ARCHITECTURE.md). | Letting it through: the parts after it on the list never start. |
| The lists of what is started are in the entry files, and are this module's face. Taken, and kept, as the owner answered on 22 December 2026. | `src/shell/` then imports no part, and each part may import it. The entry files are sensitive paths: what runs in Whatnot's page gets a coder's look. | The lists in `src/shell/`: it would import every module that imports it. An entry file for each module: several scripts in the page, each with a `start`. |
| The policy lets the background part and the helper's own pages call the helper's own files and nothing else. Taken, and kept, as the owner answered on 22 December 2026. | Tried: Chrome then stops a fetch and a socket before the network, whatever a message made the code ask for ([router.md](router.md), line 3). In phase 1 nothing calls out. | Chrome's own default, which lets every address through. |
| It leans on WXT for the build and the entry files' form, and on nothing WXT sets in the page. Taken, and kept, as the owner answered on 22 December 2026. | L11. WXT's sign of a newer copy is an event that Whatnot's page could send too (L23), and `lifecycle` sees a reload by itself. Whatnot's own listeners need not get WXT's message. | Passing WXT's sign on to the stop that `start` gives: a way for Whatnot's page to end the helper. |
| The script starts once the page stands, in the top frame, as Chrome does by default. Taken, and kept, as the owner answered on 22 December 2026. | Least in the way of Whatnot's own loading (D10). An inner frame is refused at the door anyway. | Before the page's own scripts: no part needs it, and `screen`'s design does not ask for it. |
| Proved end to end, with unit tests for what only stand-ins can show, and the done-check runs both. `loaded` is for every module's end-to-end tests. Taken, and kept, as the owner answered on 22 December 2026. | It is the first module that Chrome loads, so what other designs left to Chromium is proved here (lines 5 to 7). The done-check as it stood ran no test of lines 8 to 10. One way of loading, behind `nowhere`, keeps every such test from the real Whatnot (L5). | The end-to-end tests alone as the done-check. Each module's tests loading the extension themselves. |
| `loaded` takes a make, and hands it to the fake as it is. Taken, and kept, as the owner answered on 23 December 2026. | [try-quiet-chat](try-quiet-chat.md#3-interface) needs the built helper on Whatnot's real structure, where its readers work. One way of loading stays (L5). | Such a test loading the helper itself. |
| What a later module adds to the manifest is one line of its own on a list, `added`, and that module's slice writes it. Taken, for review, on 2026-12-23. | The owner's answer on `unlimitedStorage` may come after slice 4, and `log-store` 2 waits for it anyway. The test stays exact, and a far side or a page of the helper's own needs no slice here either. | A slice here that asks for `unlimitedStorage`: it would wait on another module's question, and be for nothing after a no. The test loosened to what `pnpm -s manifest` lets through: a permission that nobody needs would pass. |
| `store`'s `shut` is handed to `startBackground` by the background part's entry file. Taken, for review, on 2026-12-23. | `src/shell/` is in the page's script as well. Imported there, `store` brought along the code that opens the storage (D13). Since `store` 3 the build leaves that out (tried), and handed in, it does not hang on the build. | Importing `store` in `src/shell/`, as was first built. A face of its own for the background part. |
| `showOf` gives a show's code to any part that asks. Taken, for review, on 2026-12-23. | [show-log](show-log.md#3-interface) keeps each show under its code. The address is the owner's to correct, so one file alone knows its form. | The code handed to each part beside the address: every part would get what one needs. `show-log` taking the address apart itself: a second place to put right. |
| A show's address may end in a `/`, and nothing may follow that. Taken, for review, on 2026-12-23. | The owner gave the address up to the show's code. A `/` more is the same page to any site, and a helper that stayed away for it would look broken. What lies below a show's page is not known, and may be no page to run a show from. | The address without the `/` alone. Every page below a show's as well. |
| The mark is looked for once a second, and put back on the root of that moment. Taken, for review, on 2026-12-25. | As [screen](screen.md#5-decisions) does with its element: a page that threw it out every time is not kept busy without end. | At each change of the page. |

## 6. Map

- [ARCHITECTURE.md, "Components"](../ARCHITECTURE.md#components):
  the parts this module starts, and where each runs.
- [PLAN.md, Decisions](../PLAN.md#decisions): D14 for what the
  manifest may ask, D10 and D16 for what a reload and the mark must
  keep to, D5 for why nothing hides.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L2, L11,
  L17, L20 and L23.
- [lifecycle.md](lifecycle.md): `start`, a life, a place, a
  reload. [router.md](router.md): `open`, `ask`, the table, who may
  ask. [store.md](store.md): `shut`, and its `entries`.
  [types.md](types.md): the list. [log-store.md](log-store.md): the
  next module on the door's table. [show-log.md](show-log.md): who
  asks for `showOf`, and brings the first own page. [fake-whatnot.md](fake-whatnot.md):
  `attach`, `addresses`, `nowhere`, `refused`, "A make".
- [screen.md](screen.md): the first part on the list, the places it
  gives the others, and the hands for a test.
  [page-capture.md](page-capture.md): the second, its seat, and what
  it leaves out of a copy by the mark's name.
- [wxt.config.ts](../../wxt.config.ts): the name, the host,
  `storage` and the policy: a sensitive path.
  [tools/checks/manifest.mjs](../../tools/checks/manifest.mjs):
  what `pnpm -s manifest` refuses in the built manifest.
- [eslint.config.js](../../eslint.config.js): what `src/shell/` and
  `src/entrypoints/` may name, the page's `document` among it.
- [playwright.config.ts](../../playwright.config.ts): one worker,
  no second try.
- In the installed WXT, to read again at an upgrade (L11):
  `wxt/utils/define-content-script` and `define-background`, the
  form of an entry file, with `noScriptStartedPostMessage`;
  `wxt/utils/content-script-context`, what WXT sets in the page;
  `virtual/background-entrypoint`, which calls the background
  part's `main` in the first turn.
- In `e2e/shell/`: `loaded.ts`, and what it drives Chrome with,
  `background.ts` and `script.ts`; `added.ts`, and what puts it on top
  of the table, `manifest.ts`.
- The shelf holds nothing for this module.

## 7. Open questions

### What does Chrome's address bar show on the page you run a show from?

Decided: `https://www.whatnot.com/dashboard/live/` and then the show's
  own code, by the owner, 22 December 2026.

- `https://www.whatnot.com/dashboard/live/` and then the show's own
  code (recommended): the builders' best guess from what is public,
  and one tap if it is right. No builder has seen the page (L5).
- `https://www.whatnot.com/live/` and then the show's own code: the
  address that viewers get too.
- Another address: answer in your own words with what the bar shows,
  the show's own code swapped for the word CODE.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When the helper is updated while a show is on, what should happen in the open page?

Decided: It comes back by itself within seconds, by the owner, 22
  December 2026.

- It comes back by itself within seconds (recommended): the new
  background part puts a fresh copy of the script into the show's
  page, and nothing is loaded again. Tried on Chromium by hand. It
  needs D14 widened by one permission, `scripting`, and whether
  Chrome then shows a seller a new warning is to be checked first
  (L20). The parts start as after a load of the page.
- The update waits for the show's end: the page's script keeps the
  background part awake while a show is open, and Chrome's documents
  say an update goes in only once the helper is idle. Nothing is
  cut short, but it cannot be tried before the helper is in the
  store.
- Whatnot's own screen stays, and a line says that the helper was
  updated and comes back when the page is loaded again: its words
  would be asked of you first.
- Nothing is said, as it stands now: the helper's parts leave the
  page, and come back when the page is loaded again.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-23, in four build slices after the design of
2026-12-22 and four looks at it. The second and the third, `shell` 3
and 4, changed tests alone; the last, `shell` 5, gave the face
`showOf`, as `show-log` asked. What they settled is in the sections
above. Looked over on 2026-12-24, with `screen` on the parts' list: the
design stands, and no slice is added.
Put right on 2026-12-25 (fix-dcf830): the mark was set once, on the
root that the page had as the door answered. Whatnot's page threw out
what it did not put there at the owner's first try on a show, and a new
root then stayed without the mark (seen on Chromium, with the fake).
affects: log-store
