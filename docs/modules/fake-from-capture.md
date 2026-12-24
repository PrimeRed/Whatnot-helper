---
module: fake-from-capture
state: building
approved: 2026-12-24
kind: library
phase: 2
order: 1
depends: [types, fake-whatnot, page-capture]
files: [src/fake-from-capture/**, e2e/fake-from-capture/**, fakes/captured/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/fake-from-capture/ && pnpm -s e2e e2e/fake-from-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of fake-from-capture", size: S, state: landed}
  - {id: 2, kind: build, title: "the fake's pages made from the saved copies", size: M, state: landed}
  - {id: 3, kind: build, title: "the list of sales, taken from the copies", size: S, state: todo, phase: 3}
  - {id: 4, kind: build, title: "a product's menu and form, taken from the copies", size: M, state: todo, phase: 3}
  - {id: 5, kind: build, title: "the chat's send button, taken from the copies", size: S, state: todo, phase: 3}
  - {id: 6, kind: build, title: "nothing on sale, taken from the copies", size: S, state: todo, phase: 3}
---

# fake-from-capture: the fake page built from the owner's saved copies

## 1. Purpose

Turns the copies in `captures/` that the owner saved on a show into the pages the fake Whatnot serves, so that tests run against Whatnot's real structure (L5, D12). It says what a new copy changed in that structure.

## 2. Behaviour

A library and one command, for builders and tests, and no part of the
built helper. A builder reads what it prints, and tells the owner in
other words. It reads `captures/`, writes only `fakes/captured/`, and
reaches nothing else.

**A copy read back.** `read` takes a file as `page-capture` wrote
it: the top, then the lines. It gives the top's day and time, its
version, what was taken out, and the page's tree: each element with
its name, its attributes and its children in order, each made-up
text with its kind and number. It goes by the lines' form alone:
an opening, a text, a closing or a whole empty element to a line,
one space to a level. A file with another top, or a line out of
form, is no copy, and the reason gives that line.

**The latest copy** is, of those with the products in sight, the one
whose top bears the latest day and time; of two of one minute, the one
whose name sorts last. Whatnot shows the products, the show's sales
("Sold") and more each under a tab, one at a time. A later copy in which
the map finds another tab open is passed over, and the report says so:
it only lends a kind that the latest lacks. Every file of
`captures/` but `README.md` is read, and one that is no copy stops the
take-up.

**The outline** of a copy is its tree with what is alike folded into
one. Two children of one element are alike when they have the same
name, the same attributes, and children that are alike. What counts for
nothing: the made-up value of a label, an id or a pointer; a text's
kind and number; how many alike there are; their order. It is lines
in the copy's own form: an element once for all that are alike, with how
many (`x183`, or `x4-5` where that differs from one place to
another), and a text as the kinds seen (`Number|Text`).

**Two copies compared.** `compare` gives each place where the later
outline is not alike the earlier one, once, at the highest element
where the two part:

| What | It means |
|---|---|
| `new` | the later copy has it there, and the earlier one nothing like it |
| `gone` | the earlier copy had it there, and the later one nothing like it |
| `changed` | the same place holds an element of another name, or with other attributes |
| `deeper` | it is all there, inside an element that is new |
| `shallower` | it is all there, and the element around it is gone |

A difference names the thing by its opening as the outline has it, or
as `a text`; how many of the outline's elements are inside it; and, in
the later outline, or the earlier for `gone`, its line and the names
from the root down to it. Where under a third of a thing is left as it
was, it is another: one `gone` and one `new`. It sees no change of
order, nor which of several alike changed: where parts changed places,
the report's spots say so.

**The map** says how each place that the fake's show needs is found
in a copy, by what a copy keeps: names, attributes, kinds of text,
nesting and order, never a made-up text's number. The module holds
one map, of Whatnot's page, [whatnot.ts](../../src/fake-from-capture/whatnot.ts).
`make` takes any map: a test brings its own.

| Place | It is |
|---|---|
| `head`, `video`, `chat`, `auction`, `lineup` | the element of each of the fake's five parts |
| `title`, `seller`, `watching` | where each of these words stands: a text, or a label |
| `lines`, `box` | the element whose children are the chat's lines; the field to type in |
| `waiting` | the element whose children are the products that wait |

| Kind | Cut from a copy | Its words |
|---|---|---|
| `say`, `join`, `notice` | one child of `lines` | `who` and `text`; `who` and `word`; `text` |
| `product` | one child of `waiting` | `item` |
| `selling`, `sold`, `unsold`, `idle` | the `auction` part as a copy shows it in that state | `item`, `bid`, `bidder`, `left`; `item`, `bidder`, `bid`; `item`; none |

The five parts, `lines` and `waiting` are always looked for, and the
other places where Whatnot's page has them. A build may add a place, a
kind or a word; another sort of thing is a design's. The fake knows only
the tables'. An added word or place that leads to a text or a label
stays as the copy has it, and a piece of an added kind is never drawn.
The fake refuses an added spot that leads to an element until a slice of
its own knows it.

Two things the fake asks of a map. No other place lies in the `auction`
part, or is that part, since it gives way to another piece at each
state: the fake refuses such a make. And the `video` part holds a
`video`, or is one: else no picture plays. `make` looks for neither.

**The make** is what the fake draws from:

- `page`: the latest copy's whole tree, the children of `lines` and
  of `waiting` taken out, with a spot for each place.
- A piece for each kind: one example with its tree, and a spot for
  each of its words. It is the latest copy's, or else that of the
  newest other copy that shows the kind, which `from` names. A kind that
  no copy shows has no piece, and `lacks` names it.
- A spot is the way from its piece's top down to an element or a
  text, as which child at each level, and for a label that
  attribute's name.

A place that the map finds in no element of the latest copy, or in
more than one, fails the make: the reason names the first such
place, in the table's order, and how many elements fit.

**Drawn** from a make, the page is `page`'s tree, element for element;
each of the show's words put in at its spot, as text, in the fake's own
wording, whatever kind of text stood there; for each line and each
product a piece of its kind, filled, as the last child of `lines` or
`waiting`; and the piece of the auction's state in the place of the
`auction` part. All else stays as the copy has it. Drawing is the
fake's (["A make"](fake-whatnot.md#2-behaviour)); this module draws
only in its tests. From its slice 7 on the fake alone opens the chat's
`box` without the made-up texts in it, and takes a `disabled` off the
send button while the box holds words.

**Three later slices** add to the map, each once the fake can draw what
it adds ([its slices 5, 6 and 7](fake-whatnot.md#2-behaviour)). All
above holds with them, but where they say otherwise. Of what a map is
without, the make has no spot and `lacks` says nothing.

**The list of sales**, slice 3's, for
[page-sales](page-sales.md#3-interface). It is a piece, as Whatnot shows
it in place of the products, while "Sold", the fifth tab, is open:

| It adds | It is | Its spots |
|---|---|---|
| the place `tabs`, after `waiting` | the element whose children are the seven tabs over the products | |
| the kind `sales` | the `lineup` part of a copy with "Sold" open and a sale in it, without its rows | `rows`, the element that holds them |
| the kind `sale` | one row of that list, of whatever kind the sale is | `item`, `buyer`, `price` |

- Both come from the newest copy that shows such a list, now that of 23
  December 2026 at 23:26:41. In its six rows, of one shape, the item is
  the first text, the buyer stands in a button, and the price is the last.
- A row is a sale by the buyer in it. Under the fourth tab, as in the
  copies of 21:04 that day, one has a buyer too: the open tab tells.

**The menu and the form** that start an auction, slice 4's, for
[page-run](page-run.md#3-interface). Whatnot puts either last in the
element that holds its controls over the picture:

| It adds | It is | Its spots, each where the copy shows it |
|---|---|---|
| the place `panel`, after `tabs` | the element in which the menu or the form comes last | |
| to the kind `product` | a row is one only with its opener | also `opener`, `opener-word` |
| the kind `menu` | the menu of a product, open | `line`, `line-word`, `out` |
| the kind `form` | the form that starts an auction, open | `button`, `out`, `sudden`, `bid`, `seconds`, `late`, a `-word` for each but `out`, and `length` |

- A spot that ends in `-word` leads to the text or the label with that
  control's word, and `length` to the text in which `seconds` reads. Each
  other leads to an element, `late` to the one that holds its buttons.
- Each is told by its place, in the order in which
  [the owner names them](page-run.md#7-open-questions): `out` is the one
  button in the head, `button` the second at the form's foot, `sudden`
  what bears `aria-checked`, and `opener-word` the opener's label. Of the
  menu's five lines, alike in shape, the map takes the first, as the fake
  puts the word in.
- **An open copy**, with something open in `panel`, is passed over as one
  with another tab open is, and lends kinds as that does: `menu` now from the copy of 23 December 2026 at
  20:58:40, `form` from that of 20:58:45. The report's line on it ends in
  `A menu or a form is open in it.`
- The make fails where every copy is open, and the command says so; and
  by `waiting` where each of the rest has another tab open. Nobody hands
  it an open copy before slice 4: it would be the page.

**The outlines** of `sales`, `menu` and `form` come after the page's in
`outline.txt`, each as its copy has it, the list with its rows, under a
line with its kind and its copy, each spot named at its line. The report
sets each against the one of the make before: `In the sales`, `In the
menu`, `In the form`. So a row of a new shape, as of a failed payment, is
seen.

**The send button** of the chat, slice 5's, for
[page-post](page-post.md#3-interface):

| Place | It is |
|---|---|
| `send`, after `panel` | the button that sends what stands in `box` |
| `send-word`, the last | that button's word: a text, or a label |

- Whatnot's map is without both: the owner sends with Enter alone, at
  which the fake posts where there is no `send`. `page-post`'s look says
  whether this slice is built (`docs/QUEUE.md`).

**Nothing on sale**, slice 6's. Whatnot's map takes for `idle` what
[page-auction](page-auction.md#2-behaviour) tells as `idle`: an item, the
description under it and a price, with no bidder and no time. With one
more text there, how many are left, it stays `unsold`. The piece keeps
the copy's made-up item, as `idle` has no words.

**The command.** `pnpm -s captured` takes the latest copy up:

| It finds | It does | Exit code |
|---|---|---|
| no copy in `captures/` | says so | 0 |
| that `fakes/captured/` is what it would write | says so | 0 |
| a file that is no copy | names the file and its reason, with the line that is out of form | 1 |
| a place that the map does not find once | names the place, and how many elements fit | 1 |
| otherwise | writes the two files, and prints the report | 0 |

The two files, in `fakes/captured/`, are `make.json`, the make, and
`outline.txt`, the latest copy's outline with each place named at its
line. Else both stay as they were. Given two files' names, it changes
nothing and prints their comparison.

**The report**, of a take-up, with each line only where it has
something to say:

```
whatnot-page-2026-12-22-184530.txt, made 2026-12-22 at 18:45 by Whatnot-helper 0.1.0: 4310 elements.
Passed over: whatnot-page-2026-12-22-190210.txt, which is later. Another tab than the products' is open in it.
Not read: 2 frames or walled-off parts. What is inside them is in no copy.
Against whatnot-page-2026-12-20-101500.txt: 2 differences.
1. In the chat, deeper: <div role="log"> with 24 inside, now inside a new <section>. At html > body > main > section > div, line 99 of the later outline.
2. Elsewhere, gone: a text. At html > body > nav > span, line 12 of the earlier outline.
Every place found.
From an older copy: idle, from whatnot-page-2026-12-20-101500.txt.
From a later copy: sold, from whatnot-page-2026-12-22-190210.txt.
In no copy: unsold.
At another spot: seller, watching.
Another kind of text: left, in selling: Time before, Text now.
```

It is set against the copy the make was of before. The first take-up
says `The first copy.` there, and one with no difference
`The same structure.`, or that the copy before is gone. A difference is
`In` the part of the fake's in which it lies, as the map finds it, and
else `Elsewhere`. The last two lines name each place whose spot in `page`
is another than in the make before, which is no fault, and a word's
spot whose text is of another kind.

**What it leaves to others.**

- Drawing a make, playing the show into it, that a word stays text there
  (D15), what is drawn for a kind that a make lacks, and refusing a make
  that cannot be drawn: `fake-whatnot`.
- A state that no copy shows: `docs/QUEUE.md`. Running the command when
  a copy lands: the conversation's that adds it.

## 3. Interface

Its face is [index.ts](../../src/fake-from-capture/index.ts), which
says where each type is, with `whatnot`, the map, and:

```ts
function read(name: string, text: string): Result<Saved, { kind: 'no-top' } | { kind: 'bad-line'; line: number }>
function outline(root: El): string[]
function compare(earlier: El, later: El): Difference[]
function make(copies: readonly Saved[], map: Map): Result<Make, { kind: 'not-once'; place: Place; found: number }>
```

Slices 3, 4 and 5 add to it, in turn:

```ts
type Place = … | 'tabs'
type Kind = … | 'sales' | 'sale'

type Place = … | 'panel'
type Kind = … | 'menu' | 'form'
function make(…): Result<Make, … | { kind: 'all-open' }>

type Place = … | 'send' | 'send-word'
```

- `copies` come in any order. In a map, a place and a word are each a
  function from a tree to every spot that fits, and a kind says of an
  example whether it is one. `away`, which a map may have, says whether
  a page has another tab open. So slice 3's `sales` finds in a whole page
  the part with the list, and none unless "Sold" is open, and slice 4's
  `open` says whether something is open in `panel`.
- The two files of `fakes/captured/` are its face too. `make.json` is a
  `Make` as JSON, which a test reads, typed so, and hands to the fake's
  `attach`. Neither module imports the other: the fake has a type of its own
  for it, and the type check holds the two together there.

## 4. Acceptance

Lines 1 to 5 are slice 2's, and lines 6 to 9 those of slices 3 to 6, in
turn. Line 1, and what lines 6 to 9 say end to end, is proved in
`e2e/fake-from-capture/`, in Playwright's own Chromium with no
extension, behind `nowhere`. Lines 2 to 4, and the rest of lines 6 to 9,
by unit tests in `src/fake-from-capture/`, in jsdom: on pages, maps and
folders of the tests' own, copied with `page-capture`'s `scrub` and
`fileOf`. Line 1 is in `own-page`, line 2 in `read` and `make`, line 3
in `take-up`, and line 4 in `compare` and `report`.

By hand, for each of lines 6 to 8: the slice writes what it adds into the
map of Whatnot's page, from the copies that Behaviour names, and runs the
command. Its entry says by what each thing added is known, that the page
and the other pieces are as before, and what the make lacks, and why.

1. The fake Whatnot serves a page with the structure of the owner's latest saved copy. With the project's own make handed to the fake's `attach`, the live screen at the show's start, read in the browser, holds the make's `page` element for element: name, attributes, order and depth, with a piece of its kind for each line, each product and the auction's state. Beyond that the page holds only what a copy never keeps, as class names and the fake's own script and style, and what the fake draws, marked `data-by-hand`, for a kind that the make lacks. That this copy is the latest in `captures/` no check holds: the second open question. Proved by a test.
2. A copy is read back whole, and the make is of the latest. `read` gives the tree of a page that `scrub` copied, element for element: names, attributes, order and depth, a `div` inside a `p` among them, and each text with its kind and number. A file with no top, and one with a line out of form, is refused with its reason. Of three copies `make` takes its page from the one with the latest top, in whatever order they come, and of two of one minute from the one whose name sorts last. That page is the copy's tree without the children of `lines` and `waiting`. Drawn as Behaviour says, with a show's words, a piece of each kind of line and the auction in the state that the copy shows, and copied again by `scrub`, it compares with the copy it was made of: nothing new, changed, deeper or shallower, and nothing gone outside `lines` and `waiting`. A later copy with another tab open is passed over. A kind that the latest copy lacks comes from the newest other copy that shows it, named in `from`; one that none shows is in `lacks`. A place found in no element, and one found in two, fails the make with its name and that number. Proved by a test of each.
3. A new saved copy is taken up by one command, with no hand work. In a folder with the make of one copy, and a later copy of the same page with other words and other numbers of lines: one run writes the make and the outline of the later copy and changes no other file; the outline names each place at its line; a second run changes nothing and says so. With no copy it writes nothing, and the exit code is 0. With a file beside them that is no copy, by its name older or later, and with a later copy in which a place is not found, both files stay as they were, the exit code is 1, and what is printed names the file and its reason, or the place. With a later copy that has another tab open, it writes the page of the one before, and names the one passed over. Given two names it writes nothing, and prints each difference between those two. The project's own `fakes/captured/` holds what the command writes from the copies that its make names, in `copy` and in `from`; with no make, it holds nothing. No test runs the line of `package.json`, which writes into the project's own folders. All else is proved by a test of each.
4. It says plainly what changed in structure between two saved copies, so that a break is seen before sellers see it (L1). Two copies of one page that differ in every word, class name and id, and in how many lines and products they hold, compare with no difference. One change gives one difference, of its kind and at its place: an element added, one taken out, a role given, an element put around a part, one taken from around it, a text gone from an element, a kind of line not seen before. Three changes give three. 300 lines of chat of four kinds are four elements in the outline, each with how many. The report has each line as Behaviour has it: a difference `In` its part or `Elsewhere`, with its line in the right outline; `Not read` only where the top's number is not 0; the kinds from an older copy and those in no copy; a place at another spot, as where two parts that are not alike changed places and compare the same; a spot whose text is of another kind. Proved by a test of each.
5. The owner's copies are the fake's page. Slice 2 writes the map of Whatnot's page and runs the command. Its entry gives the copy that the make is of, that every place was found, and the make's `lacks`. That the map's chat is Whatnot's, the try that ends phase 2 shows. By hand.
6. The list of sales is taken from the copies. Of a copy with the products and a later one with "Sold" open: the make's `page` is the first's, with a spot for `tabs`; `sales` and `sale` are pieces, both named in `from`, `sales` with its `rows` and nothing in them, `sale` with a spot for each of its three words. Of two copies with the list the newer gives both. A copy with "Sold" open and no sale in it, and one with another tab open over a row that has a buyer, give neither. Where no copy shows the list, both are in `lacks`. A latest copy without the row of tabs fails the make with `tabs`. The outline has the list with its rows, and a row of a new shape is one difference, `In the sales`. With a map without the three, the make and `lacks` have none. End to end, with the project's own make handed to the fake and `everySale` played, at 0:35 and at its end: with "Sold" opened the page holds the make's `page` as line 1 has it, but that the second and the fifth tab have changed marks and `sales` stands in the place of `lineup`, with a `sale` for each sale, the newest on top, and beyond that only what is marked `data-by-hand`; with "Auction" opened again, `lineup` and the marks are back. Proved by a test of each. The rest by hand.
7. The menu and the form that start an auction are taken from the copies. Of a copy with nothing open, a later one with the menu open and a still later one with the form open, the make's `copy` and `page` are the first's, with a spot for `panel`, and the report names the two passed over. `menu` and `form` are pieces, named in `from`, with each spot that the copy shows and none that it lacks. Of two copies with the form open the newer gives it. `product` has its opener's two, also where the second row alone has one, and where only an older copy or an open one shows it. A kind that an open copy alone shows comes from there. With open copies alone `make` answers `all-open`; with one more that has another tab open it fails with `waiting`; the command says either. The outline has both pieces; a form with one field more is one difference, `In the form`; a menu with a line of a new shape one, `In the menu`. With a map without these the page is the latest copy's, and `lacks` has neither. End to end, with the project's own make handed to the fake: whole presses of the second product's opener and of the menu's line open the menu, then the form, last in the element at `panel`, each its piece element for element, but for the words and what a field shows, which are the fake's; each cross closes. Proved by a test of each. The rest by hand.
8. The chat's send button is taken from the copies. With a map that has `send` and `send-word`, the make's `page` has a spot for each, the word's in a text and in a label. A latest copy without the button, though an older one shows it, and one with two, fails the make with `send` and that number. With a map without both the make has neither spot, and is else the same. End to end, with the project's own make handed to the fake: words put in the box by a script, then a whole press of the button, or Enter where the make has no `send`, stand in the chat once, as a line of the kind `say`, and `posts` gives that one line; where it has no `box` that takes words, nothing is posted. Proved by a test of each. The rest by hand.
9. The auction's place with nothing on sale is taken from the copies. On trees in the shapes of Whatnot's auction, the project's map finds `idle` in an item with its description and a price, and not in one that has a time, a bidder or how many are left too; no tree is of two kinds. The project's own make has a piece for `idle`, named in `from`, and not in `lacks`. End to end, at the standard show's start, at 0:55 and at 1:30 the auction's place holds that piece element for element, and nothing marked `data-by-hand`. Proved by a test of each. By hand: the slice runs the command, and its entry says what it printed, that the page and the other pieces are as before, and `affects: page-auction`.

## 5. Decisions

Each was taken by a helper, by 2026-12-24, and can be undone later.
"Kept" is as the owner answered on 23 December 2026.

| Decision | Why | What else was considered |
|---|---|---|
| A place is found by a map, written over what a copy keeps. The map of Whatnot's page is written once, from the owner's copies. Kept. | A copy holds no word, class name or id (D12). A map finds its places again in the next copy; where it does not, that is the break, said by name (L1). | Places marked by a made-up text's number: hand work for every copy. |
| A make is data in a file, and the fake draws it. Kept. | A file needs no import between `src/` and `fakes/`: the rules check refuses one way, and the other makes a ring. | A function that draws the show: its rules in two modules. |
| The make is kept in the repository, and the command alone changes it. Kept. | A take-up is then a change of its own, whose checks show what broke (L1). | The make made anew at each run: a copy of a changed page would fail main as it lands. |
| The latest copy gives the page. A kind it does not show comes from the newest older copy that does, and the report says so. Kept. | One press shows one moment: a later copy from a quiet one must not take the `join` line from the fake. | The latest alone, and the owner saves again (D1). |
| Copies are compared by their outlines, where how many, which order and a text's kind count for nothing. Kept. | Two copies of one page differ in nearly every line, by numbers alone. | The files compared line by line. |
| A builder reads a copy by its outline, and copies stay whole. Kept. | A busy show's copy is more than a session reads (tried). | Long runs cut short: no longer the page. |
| One command, of `package.json`'s scripts, with no new dependency. Kept. | Line 3. Vite, on the list (D19), runs a module's TypeScript (tried). | A test that writes files. |
| Proved by unit tests, and end to end where the fake serves the make: the done-check runs both. Kept. | All but the drawing is plain data. | Unit tests alone. |
| What the fake asks of a map is left to the tests that hand it the make. Taken, for review. | The fake refuses the first by name, and `page-video`'s test plays the picture. | `make` refusing both: the rule in two places. |
| The sales, the menu with the form, and the send button come in slices of their own, each after the fake's. Taken, for review. | Until the fake's slice is in, it refuses such a make. | In slice 2: phase 2 would wait. |
| The list of sales is a piece, which the fake puts in the place of `lineup`. Taken, for review. | Whatnot shows the products or the sales, never both. | A place of `page`: no copy could be taken up. |
| One piece, `sale`, serves every kind of sale. Taken, for review. | The rows have one shape, and no word for the kind. | A piece for each kind: guesses. |
| An open copy lends kinds, never the page. Taken, for review. | A test begins with nothing open. The owner's two differ in the panel alone (tried): the rest is as good as in any. | The panel cut out of the latest copy: a page that no copy shows. |
| A product is a row with its opener. Taken, for review. | By the owner's answer it is there all the time, and so it is in all eight copies of the products. One without it is a break: `product` then comes from an older copy. | The opener left out where a row lacks it: lost in silence. |
| Once the map has `tabs`, `panel` or the send button, a copy without it is not taken up, and no older copy lends its own. Taken, for review. | One rule for every place, and nothing lost in silence (L1). | An older copy's set into the page: one that no copy shows. |
| `selling` is taken only from an auction with a bid. Taken, for review. | Before the first bid Whatnot shows no bidder: a piece of the newer copy, of 00:42:59, would never show who bids. | That copy. Now the fake has the bidder's place before a bid too, empty. |
| `join` has the shape of a plain message. Taken, for review. | The owner says that the two may be made alike ([page-chat](page-chat.md#7-open-questions)), and no copy shows another but for badges and links. | `join` in `lacks`, and drawn by hand. |
| `video` is the first of the page's two `video`s. Taken, for review. | It stands under what Whatnot draws over the picture; the other, with an `audio`, stands after that. | The element around both: the auction is in it too. |
| `title` is the text over the tabs of the products, and `watching` the number between the clock and the show's address. Taken, for review. | The first alone has a `title` label. No copy can tell for certain. | Both left out: `page-auction` would have neither. |
| A later copy with another tab open lends kinds, never the page. Taken, for review. | It lacks the products with nothing wrong. | An older copy's products set into it. |
| An item, its description and a price, with no bidder, no time and no number left, is `idle`. Taken, for review. | `page-auction` tells it so, and reads what the fake draws by hand as `unread`: "Run next" would be off as an end-to-end test begins. Of eleven copies two show it, of 23 December at 21:04 (tried); nobody has said what stood there. | To wait for a copy saved before a show's first auction (`docs/QUEUE.md`): it can still take this one's place. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D12 for a copy and whose
  `captures/` is; D19 for the command.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5.
- [page-capture.md](page-capture.md): "The copy" and "Its form" for
  what `read` reads, Presentation for the top, Interface for a test's
  copies. A unit test may use `document`; the module's
  other files may not ([eslint.config.js](../../eslint.config.js)).
- [fake-whatnot.md](fake-whatnot.md): the parts and the happenings, for
  the places, the kinds and their words; "A make" for how one is drawn.
  [make.ts](../../fakes/whatnot/make.ts): what the fake reads of a make
  and refuses. [own-make.spec.ts](../../e2e/fake-whatnot/own-make.spec.ts):
  the pattern for line 1, a page read in the browser beside a make.
- For slice 3 [page-sales.md](page-sales.md), "A row"; for slice 4
  [page-run.md](page-run.md), "The way" and "What it is asked"; for slice
  5 [page-post.md](page-post.md), "The way". Of each its Interface and
  open questions, and the fake's slice.
- [rules.mjs](../../tools/checks/rules.mjs): `cleanCapture` reads
  `captures/` alone, and lint leaves `fakes/captured/` unread: only what
  the command writes goes there.

## 7. Open questions

### Are your saved copies of Whatnot's page in the project? This part makes the page that the builders test on from the copies of your try of the Capture button: one from a private show, and one from a real show with chat and an auction running. It cannot be built before a copy is in, so it waits for your answer.

Decided: Both copies are in, by the owner, 24 December 2026.

- Both copies are in (recommended): you answer this once your try
  is done and a conversation has told you that both files are in
  the project. The test page is then Whatnot's real page from the
  start, with real chat and an auction in it, and all that reads
  Whatnot's page is built on that.
- Only the copy from the private show is in, and the builders start
  with it: the building starts sooner. Until your copy from the
  real show comes, the test page has no auction and hardly any chat
  in it. That copy is brought in later, and whatever it shows
  otherwise has to be mended then.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When you hand a new saved copy to a conversation, who brings it into the page that the builders test on? A copy in the project changes nothing by itself: one command reads it, renews the test page from it, and says what Whatnot changed.

Decided: The conversation that adds the copy, right after, by the owner,
  23 December 2026.

- The conversation that adds the copy, right after (recommended):
  you hand the file over and do nothing more. The copy goes in
  first, exactly as it is. Then the same conversation runs the
  command, as a change of its own, and tells you in plain words
  what Whatnot changed. Where that breaks a part of the helper, the
  copy is in all the same, and the builders mend the part on their
  next run. If a conversation forgets the command, nothing warns
  anyone, and the test page stays as it was.
- The project's checks refuse a copy that has not been brought in:
  the copy and the renewed test page go in together, so no copy is
  ever forgotten. But a copy that shows a break cannot go in until
  the helper is mended to fit it, and until then the builders do
  not see it.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### After your first two copies, when will you save a new copy of Whatnot's page? A new copy is how the builders see that Whatnot has changed its page: it is compared with the copy before, and the helper is mended where it no longer fits. A copy is one press of Capture, and the file handed to a conversation after the show.

Decided: When the helper tells you that a part of it is off, by the
  owner, 23 December 2026.

- When the helper tells you that a part of it is off (recommended):
  nothing to remember on a normal show. On the show where the
  helper says that it cannot find something on Whatnot's page, you
  press Capture once, and hand the file over afterwards. The
  builders see what Whatnot changed and mend it. They learn of a
  change only once it has reached you on a show.
- At the start of every show: one press each time, and a file to
  hand over after each show. A change is seen at the first show it
  touches, also where the helper itself noticed nothing.
- Once a month, and when the helper says that a part is off: a
  change that the helper did not notice is seen within the month.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design (2026-12-22), and six looks (to 2026-12-24):** what the
fake asks of a map, and slices 3 to 6. Tried on the eleven copies: where
each tab, list, opener and panel is.

affects: fake-whatnot, page-post

**2, the fake's pages (2026-12-24).** Of the owner's eleven copies the
make is of that of 24 December at 00:43:01: 610 elements, every place
found, `selling` of 23 December at 21:09:58, `sold` of 21:11:30.

- It `lacks` `notice`, as each line of chat is made as a message is, and
  `idle`, until slice 6. The map has no `seller`: no copy shows where.
- The auction is the second of two `section`s over the picture. With a
  bidder and a time it is `selling`, with a bidder alone `sold`, with
  neither and a third text under the item, how many are left, `unsold`.

affects: page-video, page-auction

**fix-0bf59d (2026-12-24).** The design took products and sales to stand
on one page. Now a copy with "Sold" open is passed over.

affects: page-lineup, page-sales, page-post
