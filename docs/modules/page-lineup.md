---
module: page-lineup
state: approved
approved: 2026-12-24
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
  - {id: 3, kind: build, title: "the rows themselves, for the module that presses in them", size: S, state: todo}
  - {id: 4, kind: build, title: "the row of tabs and the open one, for the reader of the sales", size: S, state: todo}
---

# page-lineup: the products waiting in the show

## 1. Purpose

Reads from Whatnot's page the products lined up for the show: their names and their order. It tells when Whatnot shows another list in their place. It reads only.

## 2. Behaviour

A library in the page's script, which others call: `run-sheet`,
`page-run` and `page-sales`, later `weight`. It has no words of its
own, keeps nothing past the page, changes nothing in Whatnot's page,
and sends nothing.

**The line-up** is one place, `waiting`: the element of Whatnot's
page whose children are the products that wait. The reader knows it
by what a saved copy keeps of it, a role, a label, names and
nesting, and never by a class name (L1). Slice 2 writes the finder
from what the owner's copies show (line 6).

**The tabs.** Whatnot shows one list at a time in that spot, by a row
of seven tabs above it: the products to auction under the second,
"Auction", buy-now products under another, the show's sales under the
fifth, "Sold". The lists look alike: a row of the fourth tab's has the
very shape of a product that waits, and a sale has its item at the very
spot of a product's name (tried on the owner's copies). So the reader
reads no list before it knows which tab is open: the one whose
`aria-selected` is `true`.

It sets two needs for the part `lineup` with
[page-health](page-health.md#2-behaviour), which looks for a place,
and says when it is lost and when it is back:

| Need | Its place | Stands |
|---|---|---|
| the first | `tabs`: what holds the row of tabs. It fits only with exactly one tab open | as long as the listeners' lives |
| the second, in the life that the first gives | `waiting`, beside that row of tabs | while "Auction" is the open tab |

So another tab open is no fault: nothing is looked for that Whatnot does
not show then, and no line says that the line-up is off. A row of tabs
that cannot be read is one, as a list missing under "Auction" is. The
reader hears a tab change at the page's word, and at each word of the
page looks at the tab before it reads a row: where tab and rows change
in one turn, no row of the other list is given out. The seller goes to
"Sold" and back in mid-show, since
[page-sales](page-sales.md#2-behaviour) reads there what was no auction.
Whichever of tab and rows Whatnot changes first then, no sale whose
buyer stands in its row is given out as a product.

**A row** is a child of that element. It is one of three things:

| A row | Is known by | Is |
|---|---|---|
| a product | its name stands in it, once, at the spot where the outline has it, and is not empty | given out. What else stands in the row, as a price, how many are left or the button that opens its menu, counts for nothing, there or not |
| no product | a shape that slice 2 lists from the outline, as a heading between two rows. The owner knows of none (the third open question) | passed over |
| neither | anything else, and always a row that gives a buyer: that is a sale, which stands there for a moment as the seller goes to "Sold" or comes back | not read, and then nor is the list: see below |

**While Whatnot's menu or form is open,** as
[page-run](page-run.md#2-behaviour) opens them to start an auction,
the line-up is found as before: `page-run` asks for it once more
right before its last press. So the finder goes by no mark that a
page puts on all else beneath a form, as `aria-hidden` or `inert`, on
the line-up, the tabs, around them or on the rows. Nor does it know a
product by the button that opens its menu, which Whatnot may take away
meanwhile. A menu that opens inside a row is one more thing in it.

**What it tells.** `read` hands a listener the whole line-up each
time, as plain data ([types.md](types.md#2-behaviour)): the products
in the order in which they stand in Whatnot's page, each with its
name. Or `null` for the products: another tab is open, and what waits
cannot be seen.

| When | `hear` is told |
|---|---|
| the line-up is found: within `read` where it is there, and each time it is found again | the products that stand in it. With none, an empty list |
| the names or their order are no longer what was told last: a product sold out, taken out, put in, moved or renamed, or a row that is now no product, by an attribute alone too | the whole list as it is now, once for one word of the page, however much changed in it |
| anything else changes in a row, as its price or how many are left | nothing |
| another tab than "Auction" is opened, or is open at `read` | `null`, once, until "Auction" is open again and the list is found |
| the tabs, or the line-up under "Auction", are not found | nothing. After five seconds `page-health`'s line names it (Presentation) |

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

**The rows themselves** are for `page-run`, which presses a button in
one. `rows`, slice 3's, gives the products of the page as it is at the
call: the same products in the same order as `read` tells, each with
its row's element. It finds the tabs and the line-up by the same finders,
and gives none where either finds no element or two, so also where one
row cannot be read, and none while another tab is open. An empty line-up
gives none too. While somebody reads, `whole` tells a list not found
from the rest: it says yes with another tab open, where nothing is
wrong, and `read` tells that from an empty list. It needs no life and
no listener, sets nothing, and asks nothing of `page-health`, so another
part's finder may call it. An element is good for the turn it was given
in: after that Whatnot may use it for another product.

**The row of tabs** is for `page-sales`, which reads the list under
"Sold" and has to know the open tab as this module does. `tabs` and
`openTab`, slice 4's, give what the finder of the first need goes by:
each element of a page that fits as `tabs`, and which tab of one is open,
by its place in the row, or `null` where not exactly one is. Which place
is "Sold" is `page-sales`' to know. Both read the page as it is at the
call, whoever reads or does not, set nothing, and ask nothing of
`page-health`, so another part's finder may call them. All that the
answer hangs on is inside that element: who watches it for elements and
all attributes, and asks anew at each word, misses no change of tab, and
need not know by which mark a tab is open.

**It ends** for a listener when that listener's life does, or at the
function that `read` gave back. On a life that is over, `read` sets
nothing.

**What it leaves to others.**

- What is next. The reader gives what Whatnot's list holds, and a
  product may stand in it while it is on sale (the first open
  question). What is on sale is `page-auction`'s to tell, and
  `run-sheet` puts the two together. A product of which more are left
  stays in the list when one sells, and nothing is told.
- What the seller reads while another tab is open, and what a row of
  auctions then does: `run-sheet`'s, which hears `null`. Opening
  "Auction" is the seller's: the reader presses nothing.
- What a listener shows while the line-up is off, which it hears
  from `health`; and that `page-run` looks at the page itself, by
  `whole` and `rows`, before it presses (D16). What it presses in a
  row, and by what it knows it, is `page-run`'s.
- A price, how many are left, a weight: nobody has asked for them of
  the page.
- A list of which Whatnot draws only the part in sight, what Whatnot
  shows when no product is left, a list that the seller has searched,
  filtered or put in another order, and another tab's rows that still
  stand for a moment once "Auction" is marked open: `docs/QUEUE.md`.
- For the moment in which "Auction" is marked open over what stood under
  "Sold": a sale whose buyer Whatnot has not put in yet reads as a
  product, and a list with no sale yet as an empty line-up. The page's
  next word puts either right: `docs/QUEUE.md`.
- A list inside a frame or a shadow root, and a page where two
  elements fit: nothing is built on a guess (line 6), and it is a
  design's to mend.

## 3. Interface

Its face is `src/page-lineup/index.ts`, which slice 2 writes, and to
which slice 3 adds `rows`, and slice 4 `tabs` and `openTab`. The build links each name here to its
source.

```ts
function read(life: Life, hear: (event: Lineup) => void): Stop

type Lineup = PageEvent<'lineup', { products: readonly Product[] | null }>   // null: another tab is open
type Product = { name: string }

function rows(page: Document): readonly (Product & { row: Element })[]

function tabs(page: Document): readonly Element[]       // each that fits as the row of tabs
function openTab(tabs: Element): number | null          // counted from 1: "Auction" is 2
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  A caller hands `read` the life that `shell` started it with, or a
  part of it.
- Its part with `page-health` is `lineup`, which that list has. Its
  finders give, under the names `tabs` and `waiting`, every element
  that fits.
- `null` is in the type, so that the type check has each listener say
  what it does then.
- `rows` is for `page-*` modules alone, as
  [page-run asked](page-run.md#3-interface). What it gives holds
  elements, so it is no event, and goes into none. The same holds of
  `tabs` and `openTab`, as
  [page-sales asked](page-sales.md#3-interface). That no other module
  calls the three is prose only (`docs/QUEUE.md`).
- It grows by a field of `Product`, for a thing more that is read of
  a row, which changes nothing for who does not read it.
- A unit test of a module that hears the line-up gives a stand-in
  for `read`, which hands it lists of the test's own, and `page-run`'s
  one for `rows` too.

## Presentation

A person reads no word of this module's. While the line-up is off
they read `page-health`'s line, in `screen`'s notice, in the words
that the owner settled in [its doc](page-health.md#presentation):
`Off: the line-up. The helper cannot find what it needs for it on
Whatnot's page. Use Whatnot's own screen for it.` By the owner's
answer to the second open question it is to show only when something is
wrong: so not while another tab is open. Where the row of tabs cannot be
read and `page-sales` reads too, the one line names both parts.

## 4. Acceptance

Line 7 is slice 3's, line 9 slice 4's, and the others are slice 2's. All but line 6 are
proved by unit tests in `src/page-lineup/`, in
jsdom under Vitest's fake clock, on the real `lifecycle` and
`page-health`, on pages that the tests make with rows in the shapes
that the outline shows, under a row of tabs with "Auction" open but
where a line says otherwise. Where the outline gives no shape of a row
that is no product, what lines 1, 2 and 7 say of one has nothing to
prove. Where a line says so, it is proved too end
to end in `e2e/page-lineup/`: in Playwright's own Chromium with no
extension loaded, behind `nowhere`, with the project's own make
handed to the fake, and `read` called from a bundle of the test's
own in a world of its own, as [page-video's](page-video.md#4-acceptance)
does. The build names each test's file.

1. The products waiting are given out in Whatnot's own order. With three products standing, `hear` is called within `read`, once, with their three names in the page's order, the white space at the ends gone and each run one space. With no row, it is told an empty list. A row of a shape listed as no product is in no list. Two products of one name are both given, each at its place. A name that would be markup comes as its own characters. A listener set later is told at once what stands. What `hear` is handed comes back the same from a structured clone. End to end: at the standard show's start `hear` is told its `lineup`, name for name. Proved by a test of each.
2. A product that sells or is taken out leaves the list without a reload. After a row is taken out, `hear` is told once, a turn later, the list without it. The same, once each, after a row is put in at the top and at the end, after two rows change places, after all rows are put in anew in another order in one turn, after a name's own characters change, and after the words of each row move up by one and the last row is taken out, and after an attribute alone makes a row one that is no product. After a price changes, and after the same rows are put in anew, `hear` is not called. Nor is it, and `whole` goes on saying yes, when a form that names a product is put last in the page and `aria-hidden` and `inert` on the line-up, on the row of tabs and on what is around them, when the button in a row goes and comes back, and when a menu opens inside a row, with those marks on all the other rows. When the last row is taken out and the element stays, it is told an empty list. End to end, the standard show moved through its two minutes: `hear` is told the two that are left at 0:50, when the first product sells, and nothing more; and the fake was asked for no page. Proved by a test of each.
3. When the line-up cannot be found, it says so through `page-health`. With no element that fits, and with two: `hear` is not called, `whole` says no for `lineup`, and at five seconds of the clock `health` hears `lineup` off, with its line as Presentation has it, word for word. After the element is taken out of the page, rows added to it are told to nobody. Put back as another element, within a second of the clock `hear` is told what stands. End to end: after the fake's `remove` of the line-up, and after its `remake`, `whole` says no, and the sale at 0:50 is told to nobody; after `restore`, `hear` is told the two that wait, and the fake was asked for no page; after `rename`, the sale is told. Proved by a test of each.
4. It does not guess at a row. With a row whose name is not there, is there twice, or is empty, and with a sale's row, which has a name and gives a buyer, `hear` is not called, and at five seconds the part is off. When such a row comes into a list that was found: in that same turn `hear` is not called and `whole` says no, and a product added after it is told to nobody. Once the row is gone, within a second of the clock `hear` is told what stands, the product added meanwhile among it, and no part was called off. Proved by a test of each.
5. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though rows go. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `lineup`, and the module has no observer set. On a life that is over `read` sets nothing and calls nothing. Where one listener throws, the other is told the same list, the next change still comes to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of found, read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each.
6. It reads the line-up of Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt`, `make.json` and the map in `src/fake-from-capture/whatnot.ts`, and its entry under Built says by what it knows `tabs`, which tab is "Auction", and `waiting`, where in a row the name stands, which shapes are no product, and by what a row gives a buyer. For the last it reads the copy with "Sold" open too, as the outline has no sale: there each of the six sales has, in a `strong` beside a text, a button that holds a `strong`, and no row in the lists of the other ten copies has that, though the fourth tab's have a button in a `strong` too. It builds where the make has `waiting` and a piece for `product`, and the answers to the open questions leave one text of the row to be the name and no row in the list that is not to be auctioned, or one that the outline tells apart, and the list is there whenever "Auction" is the open tab. Otherwise it builds nothing and reports the slice blocked: what to read, and when, is then a design's to say. That it is so on a real show is the owner's try that ends phase 3. By hand.
7. It gives the rows themselves, as the page is at the call. `rows` gives the products that `hear` was told, name for name and in that order, each with the child of the line-up that its name stands in; a row that is no product is in neither. Of two products of one name each has its own row. In the turn in which a row is taken out, before `hear` is told, it is without that product. With a form open as line 2 has it, it gives the same rows. It gives none with no element that fits, with two, with one row that cannot be read, with no row, with another tab open whose rows have a product's shape, and with no one tab open. It gives them too where nobody reads, and called from the finder of another part's need. It hands out no element of another page than the one it is given. It sets no observer and no timer, and changes nothing in the page. End to end: at the standard show's start, and after the sale at 0:50, it gives the names that `hear` was told, each with its own row. Proved by a test of each.
8. It tells another tab from a page that Whatnot changed. With another tab open at `read`, over rows of a product's own shape: `hear` is called within `read`, once, with `null`, and through a minute of the clock `health` hears no part off and `whole` says yes. When another tab is opened, `hear` is told `null` once, a turn later, and no row of the other list: with tab and rows changed in one turn, in either order, and with the rows changed a turn after. One tab after another opened, none of them "Auction", tells nothing more. No sale is told as a product, where the seller goes from "Auction" to "Sold", and where they come back, over whole sales, one or more, in the shape that the copy with "Sold" open shows: with tab and rows changed in one turn, a turn apart and 0.3 seconds apart, in either order, with the rows in the same element and in a new one; and `health` hears no part off. With "Auction" open again, `hear` is told what stands within a second of the clock after its list is there. With the line-up called off, another tab opened takes the line away, and `null` is told. With no row of tabs, with two, with no tab open, and with two open: `hear` is not called, `whole` says no, and at five seconds the part is off, with Presentation's line; once one is open again, it is told within a second. End to end, with the fake's `lineup` removed and another tab marked open by the test's script in the page's own row of tabs: `hear` is told `null`, and `health` hears no part off in six seconds; after the fake's `remake` of `head`, `whole` says no. Proved by a test of each.
9. It gives the row of tabs, and which is open, to another reader. With each of the seven tabs open in turn, `tabs` gives the one element, and `openTab` its place, from 1 to 7. In the turn in which another tab is opened, `openTab` already gives the new one; with none open, and with two, it gives `null`, and `tabs` no longer gives that element. With no row of tabs `tabs` gives none, and with two both. With `aria-hidden` and `inert` on the row and around it, both give the same. They give it where nobody reads, with no list on the page, and called from the finder of another part's need. An observer that a test sets on the element, for elements and all attributes, has a word of each change after which `openTab` answers otherwise. `tabs` gives no element of another page than the one it is handed. They set no observer and no timer, and change nothing in the page. End to end: at the standard show's start one element and 2; after the test's script marks the fifth tab open in place of the second, 5; after the fake's `remake` of `head`, no element. Proved by a test of each.

## 5. Decisions

Each was taken by a helper: on 2026-12-23 by the one that designed the
module, but for the last six. Of those the first two are the look's
after `page-run`'s design, on that day, and the last four the two looks'
of 2026-12-24. Each can be undone later. What Whatnot's list holds,
when it is there, and how a row reads are not among them: those are
the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| The whole list is told each time, and only when its names or their order changed. Taken, for review. | Each listener asks what stands now, and the first of it above all. A list is short, and nothing has to be put together from what came and went. A change of a price draws nothing anew (D1). | An event for each product that came, went or moved: each listener would keep the list itself, and one missed word would leave it wrong. |
| A product is its place and its name, with no number of its own. Taken, for review. | Tried: a page that reuses its rows moved the words up and took out the last element, so an element's number would have gone to another product. A place and a name can be looked at again on the page before a press (D16). | A number for each element, as a line of chat has in [page-chat.md](page-chat.md): a line is never reused for other words. Whatnot's own id: a copy keeps none, so nobody has seen one (D12). |
| One row that cannot be read, and the line-up is off. Taken, for review. | What acts on the list starts a real auction. A product left out in silence makes another one the next (D16); a line that says so sends the seller to Whatnot's own screen (D10). What the reader does not need in a row, as a badge not seen before, takes nothing off. | The row left out. The row given with no name: each listener would have to know what to do with it. The rows above it given alone: a list that looks whole and is not. |
| That is done by the finder, and by asking `whole` when such a row comes. Taken, for review. | `page-health` has no way for a reader to call its own part lost, and needs none here: an element with such a row does not fit, and `whole` looks within its call. Tried: the reader's life ended in the same turn, and the list came back by itself. | A throw out of `each`: the part would stay lost until another element fits, though the row be gone. |
| The words of the rows are watched, not only the rows, and so are the attributes that the finders tell the open tab, a row or a name by, and no others. Taken, for review. | A row may be reused, a name may be mended by the seller mid-show, and a row may be marked by an attribute alone: `page-health` sees the same element then, and tells nobody. Tried on a page of 42,000 elements with 500 products: to read all names took 0.7 ms, and a look of the finder 1.2 ms. | The rows alone, as the chat does: a reused row keeps the old name, and "next" is wrong. A look once a second: up to a second late, right after a sale. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, for review. | As `page-chat` and `page-video` have it: the rules are a tree and a turn, which jsdom gives, and that the shapes are Whatnot's can be held only on the page drawn from the owner's copies. | Unit tests alone: the shapes proved against the tests' own copy of them. The hand-made fake: a guess, on which no reader is built. |
| The rows' elements are given by a function of their own, for the page as it is, in a slice of its own. Taken, for review. | `page-run` presses in a row, and looks in the very turn of its last press (D16): `read` tells a change only a turn later. The one finder serves both, so they cannot differ on which product is first (L1). Nothing else needs it. | The element in what `read` tells: no plain data, and out of date once a row is reused. In slice 2: its work is the finder and the reading. |
| An open menu or form of Whatnot's does not take the line-up off. Taken, for review. | `page-run` asks `whole` for `lineup` with the form open: were it lost then, no auction could be started, and after five seconds a line would show with nothing wrong. | The marks taken as a sign that the list is out of use: the seller has the same list, beneath the form. |
| Another tab open is a word of its own, `null`, and never the line that the line-up is off. Taken, for review. | The owner's answer to the second open question: the line shows only when something is wrong. The line would send the seller to look for a fault, where one press on "Auction" mends it. A listener that heard nothing would go on offering the last list. Tried, by two needs, on the real `page-health`: nothing in it changes. | The line after five seconds: false. An empty list: the seller reads that no product waits. The last list kept: it may be old when "Run next" is pressed (D16). The helper opening the tab itself: a press that nobody asked for (D16). |
| "Auction" is known by its place, the second of the row, and by the mark of the open tab, as [the map of the copies](../../src/fake-from-capture/whatnot.ts) has it. Taken, for review. | In all of the owner's eleven copies, made over four hours, the row has seven tabs and one is marked open, the second in the eight that show the products. | Its word: no copy keeps one (D12), so no test on Whatnot's real structure could hold it. The shape of the rows: the fourth tab's have the same. |
| A row that gives a buyer is no product, and takes the list with it. Taken, for review. | `page-sales` has the seller open "Sold" in mid-show. Tried: by the tab and the name alone, sales were given out as products in 8 of 24 orders of change, and a sale stood as next; with this rule in none. No product's row in the copies gives a buyer, and each of the six sales does. | The tab alone: right again at the page's next word, but wrong until then, right where "Run next" is pressed (D16). The row passed over: an empty list, and the seller reads that no product waits. |
| The other reader is given the row of tabs and the place of the open one, in a slice of its own. Taken, for review. | One break is mended once (L1), and the two cannot differ on which tab is open. Nothing in slices 2 and 3 waits for it. | The name of the open tab: this module would have to know each, and it needs only "Auction". A word at each change of tab: one more thing to listen to, where `page-sales` has a need of its own in that place. In slice 2: its work is the finder and the reading. |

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
- [fake-from-capture.md](fake-from-capture.md): "The outline" and
  "The latest copy", for the tabs; "The map" for `waiting` and the
  piece `product`. [whatnot.ts](../../src/fake-from-capture/whatnot.ts):
  by what the copies' own finder knows the tabs, the list and a name.
- [fake-whatnot.md](fake-whatnot.md): the standard show and when its
  products sell, `remove`, `remake`, `restore` and `rename`, a make,
  `nowhere`.
- [page-run.md](page-run.md): "What it looks at first" and "The part
  `run`", for what it does with `rows` and when.
  [run-sheet.md](run-sheet.md), [weight.md](weight.md): who else hears
  it. [page-sales.md](page-sales.md): "The list" and Interface, for what
  it does with `tabs` and `openTab`.
- [The copy with "Sold" open](../../captures/whatnot-page-2026-12-23-232641.txt),
  from line 180 on: the shape of a sale's row, and where it gives a buyer.
- [eslint.config.js](../../eslint.config.js): what a `page-*`
  module may name.
- `src/page-lineup/index.ts`: the face, once slice 2 has written it.
- The shelf holds nothing for this module.

## 7. Open questions

### On Whatnot's own screen, when does a product leave the list of what is coming up in your show? The helper works out from that list which product is next, and your saved copies of Whatnot's page hold no words, so the builders cannot see whether a sold product still stands in it.

Decided: When it sells, by the owner, 23 December 2026.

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

Decided: All the time, also before I go live, by the owner, 23 December
  2026.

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

Decided: The name first, then the smaller things: how many are left, as
  "915 Available", then a line of description, then the price, as
  "Starting price: $2", then the button "Product Actions". The price
  line is not always there: it is gone while an auction runs. Every row
  under the tab "Auction" is a product to auction; buy-now products have
  a tab of their own, by the owner, 24 December 2026.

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

**1, the design of page-lineup (2026-12-23),** written before any copy
was in. The rules of reading were tried outside the repository, in
Chromium 159, by a throwaway reader on the real `page-health` and
`lifecycle`, on a made-up page of 42,008 elements with 500 products: the
figures are under Decisions.

**The look after page-run 1 (2026-12-23),** with no trial: slice 3, with
`rows` and line 7, and in line 2 Whatnot's form open.

**The look after `fake-from-capture` fix-0bf59d (2026-12-24).** The
design took the list to stand on the page all the time, where it does so
only under the tab "Auction". New were "The tabs", `null` and line 8,
tried in jsdom on the trees of the owner's copies.

affects: run-sheet, page-run

**The look after `page-sales`' look (2026-12-24).** `page-sales` asked
for the row of tabs and the open one: slice 4, with `tabs`, `openTab` and
line 9. Its design has the seller go to "Sold" and back in mid-show, so a
row with a buyer is now no product (lines 4, 6 and 8), which is slice
2's. `show-log` does not hear the line-up, and is no longer named. Tried
as before: each of the eleven copies gave one row of tabs and one open
tab, the second in eight, the fourth in two, the fifth in one; and going
to "Sold" and back, in 24 orders of change, told no sale, ended on what
then stood, and called no part off. Not tried: Chrome, and how Whatnot
itself goes from one tab to another.
