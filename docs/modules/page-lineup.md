---
module: page-lineup
state: designed
kind: page-reader
phase: 3
order: 2
depends: [types, lifecycle, page-health, fake-whatnot, fake-from-capture]
files: [src/page-lineup/**, e2e/page-lineup/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-lineup/ && pnpm -s e2e e2e/page-lineup/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-lineup", size: S, state: landed}
  - {id: 2, kind: build, title: "reading the line-up", size: S, state: todo}
---

# page-lineup: the products waiting in the show

## 1. Purpose

Reads from Whatnot's page the products lined up for the show: their names and their order. It reads only.

## 2. Behaviour

A library in the page's script, which others call: `run-sheet`,
`page-run` and `show-log`, later `weight`. It has no words of its
own, keeps nothing past the page, changes nothing in Whatnot's page,
and sends nothing.

**The line-up** is one place, `waiting`: the element of Whatnot's
page whose children are the products that wait. The reader knows it
by what a saved copy keeps of it, a role, a label, names and
nesting, and never by a class name (L1). No builder has seen the
page (L5), so slice 2 writes the finder from
`fakes/captured/outline.txt` (line 6). The reader sets a need for
the part `lineup` with [page-health](page-health.md#2-behaviour),
which looks for the place, and says when it is lost and when it is
back.

**A row** is a child of that element. It is one of three things:

| A row | Is known by | Is |
|---|---|---|
| a product | its name stands in it, once, at the spot where the outline has it, and is not empty | given out. What else stands in the row, as a price or how many are left, counts for nothing |
| no product | a shape that slice 2 lists from the outline, as a heading between two rows | passed over |
| neither | | not read, and then nor is the list: see below |

**What it tells.** `read` hands a listener the whole line-up each
time, as plain data ([types.md](types.md#2-behaviour)): the products
in the order in which they stand in Whatnot's page, each with its
name.

| When | `hear` is told |
|---|---|
| the line-up is found: within `read` where it is there, and each time it is found again | the products that stand in it. With none, an empty list |
| the names or their order are no longer what was told last: a product sold, taken out, put in, moved or renamed, or a row that is now no product, by an attribute alone too | the whole list as it is now, once for one word of the page, however much changed in it |
| anything else changes in a row, as its price | nothing |
| the line-up is not found | nothing. After five seconds `page-health`'s line names it (Presentation) |

- A name is the characters of its texts, with the white space at
  the ends gone and each run of it one space. A picture gives none.
- Two products of one name are two, each at its place. A product has
  no number or id here: Whatnot may use one row's element for
  another product, by changing its words alone, so an element says
  nothing of which product it is. A product is its place in the
  list, with its name.
- **A row that cannot be read** takes the whole list with it. The
  finder takes an element for the line-up only where each row is a
  product or known to be none. When such a row comes into a list
  that was found, the reader tells nothing and asks `whole` in the
  same turn, which finds the place lost. The list is back within a
  second of the row being gone or readable. Were the row left out in
  silence, the product after it would pass for the next one, and
  "Run next" might start the wrong auction (D16, L1).

**One reading serves every listener.** It starts with the first and
stops with the last: no line in `shell`'s list. A listener set later
is told at once what stands. One that throws keeps no other from
hearing: its error is handed to the browser as an uncaught one of
the script's own world.

**It ends** for a listener when that listener's life does, or at the
function that `read` gave back. On a life that is over, `read` sets
nothing.

**What it leaves to others.**

- What is next. The reader gives what Whatnot's list holds, and a
  product may stand in it while it is on sale (the first open
  question). What is on sale is `page-auction`'s to tell, and
  `run-sheet` puts the two together.
- What a listener shows while the line-up is off, which it hears
  from `health`; and that `page-run` looks at the page itself, by
  `whole`, before it presses (D16).
- A price, how many are left, a weight: nobody has asked for them of
  the page.
- A list of which Whatnot draws only the part in sight, and what
  Whatnot shows when no product is left: `docs/QUEUE.md`.
- A list inside a frame or a shadow root, and a page where two
  elements fit: nothing is built on a guess (line 6), and it is a
  design's to mend.

## 3. Interface

Its face is `src/page-lineup/index.ts`, which the next slice writes,
and the build links each name here to its source.

```ts
function read(life: Life, hear: (event: Lineup) => void): Stop

type Lineup = PageEvent<'lineup', { products: readonly Product[] }>
type Product = { name: string }
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  A caller hands `read` the life that `shell` started it with, or a
  part of it.
- Its part with `page-health` is `lineup`, which that list has. The
  finder gives, under the name `waiting`, every element that fits.
- It grows in two places. A thing more that is read of a row is one
  more field of `Product`, which changes nothing for who does not
  read it. And should the control that starts an auction stand in a
  product's row, `page-run`'s design may ask for a name that gives
  that row's element, so that the list is found in one module. It is
  left out until that design needs it.
- A unit test of a module that hears the line-up gives a stand-in
  for `read`, which hands it lists of the test's own.

## Presentation

A person reads no word of this module's. While the line-up is off
they read `page-health`'s line, in `screen`'s notice, in the words
that the owner settled in [its doc](page-health.md#presentation):
`Off: the line-up. The helper cannot find what it needs for it on
Whatnot's page. Use Whatnot's own screen for it.` The second open
question asks when the list is there to be found.

## 4. Acceptance

Lines 1 to 5 are proved by unit tests in `src/page-lineup/`, in
jsdom under Vitest's fake clock, on the real `lifecycle` and
`page-health`, on pages that the tests make with rows in the shapes
that the outline shows. Where a line says so, it is proved too end
to end in `e2e/page-lineup/`: in Playwright's own Chromium with no
extension loaded, behind `nowhere`, with the project's own make
handed to the fake, and `read` called from a bundle of the test's
own in a world of its own, as [page-video's](page-video.md#4-acceptance)
does. The build names each test's file.

1. The products waiting are given out in Whatnot's own order. With three products standing, `hear` is called within `read`, once, with their three names in the page's order, the white space at the ends gone and each run one space. With no row, it is told an empty list. A row of a shape listed as no product is in no list. Two products of one name are both given, each at its place. A name that would be markup comes as its own characters. A listener set later is told at once what stands. What `hear` is handed comes back the same from a structured clone. End to end: at the standard show's start `hear` is told its `lineup`, name for name. Proved by a test of each.
2. A product that sells or is taken out leaves the list without a reload. After a row is taken out, `hear` is told once, a turn later, the list without it. The same, once each, after a row is put in at the top and at the end, after two rows change places, after all rows are put in anew in another order in one turn, after a name's own characters change, and after the words of each row move up by one and the last row is taken out, and after an attribute alone makes a row one that is no product. After a price changes, and after the same rows are put in anew, `hear` is not called. When the last row is taken out and the element stays, it is told an empty list. End to end, the standard show moved through its two minutes: `hear` is told the two that are left at 0:50, when the first product sells, and nothing more; and the fake was asked for no page. Proved by a test of each.
3. When the line-up cannot be found, it says so through `page-health`. With no element that fits, and with two: `hear` is not called, `whole` says no for `lineup`, and at five seconds of the clock `health` hears `lineup` off, with its line as Presentation has it, word for word. After the element is taken out of the page, rows added to it are told to nobody. Put back as another element, within a second of the clock `hear` is told what stands. End to end: after the fake's `remove` of the line-up, and after its `remake`, `whole` says no, and the sale at 0:50 is told to nobody; after `restore`, `hear` is told the two that wait, and the fake was asked for no page; after `rename`, the sale is told. Proved by a test of each.
4. It does not guess at a row. With a row whose name is not there, is there twice, or is empty, `hear` is not called, and at five seconds the part is off. When such a row comes into a list that was found: in that same turn `hear` is not called and `whole` says no, and a product added after it is told to nobody. Once the row is gone, within a second of the clock `hear` is told what stands, the product added meanwhile among it, and no part was called off. Proved by a test of each.
5. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though rows go. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `lineup`, and the module has no observer set. On a life that is over `read` sets nothing and calls nothing. Where one listener throws, the other is told the same list, the next change still comes to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of found, read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each.
6. It reads the line-up of Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt` and `make.json`, and its entry under Built says by what it knows `waiting`, where in a row the name stands, and which shapes are no product. It builds where the make has `waiting` and a piece for `product`, and the answers to the open questions leave one text of the row to be the name and no row in the list that is not to be auctioned, or one that the outline tells apart, and the list is not there only while the seller has it open. Otherwise it builds nothing and reports the slice blocked: what to read, and when, is then a design's to say. That it is so on a real show is the owner's try that ends phase 3. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-23, and each can be undone later. What Whatnot's list holds,
when it is there, and how a row reads are not among them: those are
the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| The whole list is told each time, and only when its names or their order changed. Taken, for review. | Each listener asks what stands now, and the first of it above all. A list is short, and nothing has to be put together from what came and went. A change of a price draws nothing anew (D1). | An event for each product that came, went or moved: each listener would keep the list itself, and one missed word would leave it wrong. |
| A product is its place and its name, with no number of its own. Taken, for review. | Tried: a page that reuses its rows moved the words up and took out the last element, so an element's number would have gone to another product. A place and a name can be looked at again on the page before a press (D16). | A number for each element, as a line of chat has in [page-chat.md](page-chat.md): a line is never reused for other words. Whatnot's own id: a copy keeps none, so nobody has seen one (D12). |
| One row that cannot be read, and the line-up is off. Taken, for review. | What acts on the list starts a real auction. A product left out in silence makes another one the next (D16); a line that says so sends the seller to Whatnot's own screen (D10). What the reader does not need in a row, as a badge not seen before, takes nothing off. | The row left out. The row given with no name: each listener would have to know what to do with it. The rows above it given alone: a list that looks whole and is not. |
| That is done by the finder, and by asking `whole` when such a row comes. Taken, for review. | `page-health` has no way for a reader to call its own part lost, and needs none here: an element with such a row does not fit, and `whole` looks within its call. Tried: the reader's life ended in the same turn, and the list came back by itself. | A throw out of `each`: the part would stay lost until another element fits, though the row be gone. |
| The words of the rows are watched, not only the rows, and so are the attributes that the finder tells a row or a name by, and no others. Taken, for review. | A row may be reused, a name may be mended by the seller mid-show, and a row may be marked by an attribute alone: `page-health` sees the same element then, and tells nobody. Tried on a page of 42,000 elements with 500 products: to read all names took 0.7 ms, and a look of the finder 1.2 ms. | The rows alone, as the chat does: a reused row keeps the old name, and "next" is wrong. A look once a second: up to a second late, right after a sale. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, for review. | As `page-chat` and `page-video` have it: the rules are a tree and a turn, which jsdom gives, and that the shapes are Whatnot's can be held only on the page drawn from the owner's copies. | Unit tests alone: the shapes proved against the tests' own copy of them. The hand-made fake: a guess, on which no reader is built. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D10 and D16 for a
  list that is whole or off, D12 for what a copy keeps, D15 for a
  name as plain text.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5, L18.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a `page-*` module may use, and how it treats text.
- [page-health.md](page-health.md): `need`, `whole`, `health`, the
  life that `each` gets, when it looks, and Presentation's line.
  [lifecycle.md](lifecycle.md): a life, `watch`.
  [types.md](types.md): the shape of an event.
- [page-chat.md](page-chat.md): the reader to take the pattern
  from, with one reading for every listener.
  [page-video.md](page-video.md): the pattern of an end-to-end test
  with no extension.
- [fake-from-capture.md](fake-from-capture.md): "The outline",
  which slice 2 reads before it builds; "The map" for `waiting` and
  the piece `product`.
- [fake-whatnot.md](fake-whatnot.md): the standard show and when its
  products sell, `remove`, `remake`, `restore` and `rename`, a make,
  `nowhere`.
- [run-sheet.md](run-sheet.md), [page-run.md](page-run.md),
  [show-log.md](show-log.md), [weight.md](weight.md): who hears it.
- [eslint.config.js](../../eslint.config.js): what a `page-*`
  module may name.
- `src/page-lineup/index.ts`: the face, once the next slice has
  written it.
- The shelf holds nothing for this module.

## 7. Open questions

### On Whatnot's own screen, when does a product leave the list of what is coming up in your show? The helper works out from that list which product is next, and your saved copies of Whatnot's page hold no words, so the builders cannot see whether a sold product still stands in it.

- When it sells (recommended): it stays in the list while its
  auction runs, goes when it is sold, and stays if nobody bids. It
  is what the builders took for the test page, and one tap if it is
  right.
- As soon as its auction starts: it is out of the list while it is
  on sale. The helper reads that just as well, and the test page is
  put right.
- It does not leave: a sold product stays in the list, marked as
  sold. The builders then need a saved copy of the page with a sold
  product in the list, to tell it from one that waits, and this part
  waits for that copy.
- Something else: answer in your own words.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When is that list of products on Whatnot's page? The helper can read it only while it is there. When it is not, the helper's notice reads after five seconds: "Off: the line-up. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it."

- All the time, also before I go live (recommended): then the line
  shows only when something is wrong, and nothing needs to change.
- Only once I am live: before that you read the line for a while
  with nothing wrong, and it goes by itself. The helper cannot tell
  "not there yet" from "Whatnot changed its page", so it says the
  same for both.
- Only while I have it open, by a tab or a button: with the helper's
  screen in front you could not open it, so this part is designed
  anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### How does one product read in that list, from its first word to its last? The helper gives your products by their names, and has to know which of the words in a row is the name.

- The name first, then the smaller things, as a price or how many
  are left (recommended): every row is a product to auction, and
  the name is the first thing in it.
- Something stands before the name, as a number or a word: answer
  with one row exactly as it reads.
- Not every row is a product to auction: buy-now products, givvys or
  headings stand among them. Answer with one row of each, exactly as
  it reads.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-lineup (2026-12-23).** Every section
written, from the designs of `page-health`, `lifecycle`, `types`,
`page-chat`, `page-video`, `fake-whatnot` and `fake-from-capture`,
and the stubs of the four that hear it. No copy is in `captures/`
yet, so nothing of Whatnot's list was seen: the finder is slice 2's,
from the outline (line 6). No code landed. The rules of reading were
first tried outside the repository, in Chromium 159, by a throwaway
reader on the real `page-health` and `lifecycle`, on a made-up page
of 42,008 elements with 500 products. Beyond the figures under
Decisions: a product taken out, 500 put in another order in one
turn, a list made anew and a list emptied were one call each; 60
products taken out in 60 turns were 60 calls; a price that changed
was none; a name of markup came as its own characters; with a row
that could not be read nothing was told, the reader's life ended in
the same turn, and the list came back 1.0 second after that row had
gone, with no line shown; the list taken
out gave Presentation's line at five seconds. Acceptance went from
three draft lines to six: the three are lines 1 to 3, made
observable, and lines 4 to 6 hold what the design added. `depends`
gained `fake-whatnot` and `fake-from-capture`, and the done-check
the end-to-end tests. Three lines of `docs/QUEUE.md` were added to,
and three went there.
