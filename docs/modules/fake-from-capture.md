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
---

# fake-from-capture: the fake page built from the owner's saved copies

## 1. Purpose

Turns the copies in `captures/` that the owner saved on a show into the pages the fake Whatnot serves, so that tests run against Whatnot's real structure (L5, D12). It says what a new copy changed in that structure.

## 2. Behaviour

A library and one command, for builders and tests, and no part of the
built helper. What the command prints a builder reads, and tells the
owner in words of its own. It reads `captures/`, writes only
`fakes/captured/`, and reaches nothing else.

**A copy read back.** `read` takes a file as `page-capture` wrote
it: the top, then the lines. It gives the top's day and time, its
version, what was taken out, and the page's tree: each element with
its name, its attributes and its children in order, each made-up
text with its kind and number. It goes by the lines' form alone:
an opening, a text, a closing or a whole empty element to a line,
one space to a level. A file with another top, or a line out of
form, is no copy, and the reason gives the line that is out of form.

**The latest copy** is the one whose top bears the latest day and time;
of two of one minute, the one whose name sorts last. Every file of
`captures/` but `README.md` is read, and one that is no copy stops the
take-up, however old it looks.

**The outline** of a copy is its tree with what is alike folded
into one. Two children of one element are alike when they have the
same name, the same attributes, and children that are alike. What
counts for nothing: the made-up value of a label, an id or a pointer; a
text's kind and number; how many alike there are; their order. An
outline is lines in the copy's own form: an element once for all that
are alike, with how many (`x183`, or `x4-5` where that differs from one
place to another), and a text as the kinds seen (`Number|Text`). 300 lines of chat fold to one for each kind there is. A
builder reads a copy by its outline: a few KB for megabytes (Built).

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
was, it is another: one `gone` and one `new`.
Two moments of one page differ where the page did, as with an item on
sale or none. It sees no change of order, nor which of several alike
changed: where parts changed places, the report's spots say so.

**The map** says how each place that the fake's show needs is found
in a copy, by what a copy keeps: names, attributes, kinds of text,
nesting and order, never a made-up text's number. The module holds
one map, of Whatnot's page, [whatnot.ts](../../src/fake-from-capture/whatnot.ts),
written from the owner's copies. `make` takes any map: a test brings its own.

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
other places where Whatnot's page has them. The build may add a place, a
kind or a word; another sort of thing is a design's. The fake knows only
those of the tables. An added word or place that leads to a text or a
label stays as the copy has it, and a piece of an added kind is never
drawn. An added spot that leads to an element, which the fake refuses,
waits for a slice of `fake-whatnot`, as those below do.

Two things the fake asks of a map. No other place lies in the
`auction` part, or is that part, since it gives way to another piece at
each state: such a make the fake refuses. And the `video` part holds a
`video`, or is one: else no picture plays. `make` looks for neither: the
first shows in line 1's test, and the second in
[page-video's](page-video.md#4-acceptance) (its line 6).

**The make** is what the fake draws from, as data:

- `page`: the latest copy's whole tree, the children of `lines` and
  of `waiting` taken out, with a spot for each place.
- A piece for each kind: one example with its tree, and a spot for
  each of its words. It is the latest copy's, or else that of the
  newest older copy that shows the kind, which `from` names. A kind that
  no copy shows has no piece, and `lacks` names it.
- A spot is the way from its piece's top down to an element or a
  text, as which child at each level, and for a label that
  attribute's name.

A place that the map finds in no element of the latest copy, or in
more than one, fails the make: the reason names the first such
place, in the table's order, and how many elements fit. So no
take-up loses a place in silence.

**Drawn** from a make, the page is `page`'s tree, element for
element; each of the show's words put in at its spot, as text, in
the fake's own wording, whatever kind of text stood there; for
each line and each product a piece of its kind, filled, as the last
child of `lines` or `waiting`; and the piece of the auction's state
in the place of the `auction` part. All else stays as the copy has
it, made-up texts and all. Drawing is the fake's
(["A make"](fake-whatnot.md#2-behaviour)): this module draws only in
its own tests, to prove line 2. From its slice 7 on the fake, and it
alone, opens the chat's `box` without the made-up texts in it, and
takes a `disabled` off the send button while the box holds words. As
the page opens, each element and attribute is the make's.

**Three later slices** add to the map, each once the fake can draw what
it adds ([its slices 5, 6 and 7](fake-whatnot.md#2-behaviour)). All
above holds with them, but where they say otherwise. A map may be
without `sales`, the opener, the menu, the form or `send`, and `lacks`
is then silent on it. Whatnot's is so where, as the slice finds the
copies, the latest has no such place, or none has the opener, the menu
or the form, or where neither they nor the answers to the reader's open
questions tell which it is.

**The list of sales**, slice 3's, for
[page-sales](page-sales.md#3-interface):

| Place | It is |
|---|---|
| `sales`, in the table's order after those above | the element whose children are the show's sales, and a part of the fake's, its sixth |

| Kind | Cut from a copy | Its words, each where the row has it |
|---|---|---|
| `won`, `buy-now`, `offer`, `givvy` | one child of `sales`: an auction's sale, a buy-now, an offer taken, a givvy | `buyer`, `item`, `number`, `price`, `kind`, `order`, `payment` |
| `failed` | one child of `sales` whose payment has failed | the same |

- `page` is without the children of `sales` too, a heading among
  them. The outline has them all.
- A copy holds no word, so kinds of sale that differ by a word alone
  are one shape in it. The map may take one shape for several kinds:
  each then has a piece, and the fake puts the kind's own word in it.
  With `sales` in the map, each of the five without a piece is in
  `lacks`.
- A map that has the list looks for it in every latest copy. One from
  before the first sale, where the list comes only with that, is not
  taken up: the command, given two names, says what else it changed.
- `number`, an item's own number, the fake does not have: it stays as
  the copy has it, the same in each row of a kind (`docs/QUEUE.md`).

**The menu and the form** that start an auction, slice 4's, for
[page-run](page-run.md#3-interface):

| Kind | Cut from a copy | Its spots, each where the copy shows it |
|---|---|---|
| `product` | a row that has its opener, where a copy shows one; else as above | also `opener`, `opener-word` |
| `menu` | the menu of a product, open | `line`, `line-word` |
| `form` | the form that starts an auction, open | `button`, `button-word`, `out`, `bid`, `seconds`, `late`, `sudden`, and the word `item` |

- A spot that ends in `-word` leads to the text or the label with that
  control's word, and `item` to the product's name. Each other leads
  to the element of a control or of a setting's field.
- **An open copy** is one in which the map finds the menu or the
  form. It never gives the page: while a form is open a page may mark
  all else as hidden or inert, which a copy keeps. The latest copy,
  wherever this doc says so, is then the latest with neither open.
  A map without the two takes an open copy for the page: nobody runs
  the command on one before the slice that writes them into Whatnot's
  map, which takes it up.
- `menu` and `form` each come from the newest copy that shows it, named
  in `from`. Another kind comes from an open copy only where no other
  copy shows it, without the menu or the form in it. So too a row with
  its opener, which Whatnot may hide while an auction runs: an older
  copy's is taken before a later one's without it.
- Where every copy is open the make fails, and the command says so,
  as for a place not found.
- Of the menu's lines alike in shape the map takes the first, as the
  fake puts the word in. A field that nobody can tell has no spot.
- `outline.txt` has the two pieces' outlines after the page's, each
  under a line with its kind and its copy, each spot named at its
  line. The report sets each against the make before, `In the menu` or
  `In the form`, and has one line more:
  `From an open copy: menu, from <file>; form, from <file>, newer than the page.`

**The send button** of the chat, slice 5's, for
[page-post](page-post.md#3-interface):

| Place | It is |
|---|---|
| `send`, in the table's order after `sales` | the button that sends what stands in `box` |
| `send-word`, the last | that button's word: a text, or a label |

- A map that has them looks for them in every latest copy too, and no
  older copy lends its button. Where it shows only with words in the
  box, each copy from then on needs them (`docs/QUEUE.md`); and one copy
  has to show every place that the map has, the list of sales too.
- Whatnot's map is without both also where the owner sends with Enter
  alone, and may be without `send-word`. With no `send` the fake posts
  at Enter in the box.

**The command.** `pnpm -s captured` takes the latest copy up:

| It finds | It does | Exit code |
|---|---|---|
| no copy in `captures/` | says so | 0 |
| that `fakes/captured/` is what it would write | says so | 0 |
| a file that is no copy | names the file and its reason, with the line that is out of form | 1 |
| a place that the map does not find once | names the place, and how many elements fit | 1 |
| otherwise | writes the two files, and prints the report | 0 |

The two files are `fakes/captured/make.json`, the make, and
`fakes/captured/outline.txt`, the latest copy's outline with each place
named at its line. Else both stay as they were. Given two files' names,
it changes nothing and prints their comparison.

**The report**, of a take-up, with each line only where it has
something to say:

```
whatnot-page-2026-12-22-184530.txt, made 2026-12-22 at 18:45 by Whatnot-helper 0.1.0: 4310 elements.
Not read: 2 frames or walled-off parts. What is inside them is in no copy.
Against whatnot-page-2026-12-20-101500.txt: 2 differences.
1. In the chat, deeper: <div role="log"> with 24 inside, now inside a new <section>. At html > body > main > section > div, line 99 of the later outline.
2. Elsewhere, gone: a text. At html > body > nav > span, line 12 of the earlier outline.
Every place found.
From an older copy: idle, from whatnot-page-2026-12-20-101500.txt.
In no copy: sold, unsold.
At another spot: seller, watching.
Another kind of text: left, in selling: Time before, Text now.
```

It is set against the copy the make was of before. The first take-up
says `The first copy.` there, and one with no difference
`The same structure.`, or that the copy before is gone. A difference is `In` the part of the fake's in which it
lies, as the map finds that part, the sales among them once the map has
them, and else `Elsewhere`. The last two lines name each place whose
spot in `page` is not that of the make before, to be looked at and no
fault, and a word's spot whose text is of another kind than there.

**What it leaves to others.**

- Drawing a make in the browser, the show played into it, that a
  word stays text there (D15), what is drawn for a kind that a make
  lacks, and refusing a make that cannot be drawn: `fake-whatnot`.
- A state that no copy shows: `docs/QUEUE.md`. Running the command when
  a copy lands: the conversation's that adds it.
- A copy with sales on the screen, a failed payment among them, one
  each with the menu and the form open, and one with words in the chat
  box: `page-sales`, `page-run` and `page-post` ask the owner for them.
- Whether a copy is clean: `pnpm -s rules`.

## 3. Interface

Its face is [index.ts](../../src/fake-from-capture/index.ts), which
says where each type is, with `whatnot`, the map, and:

```ts
function read(name: string, text: string): Result<Saved, { kind: 'no-top' } | { kind: 'bad-line'; line: number }>
function outline(root: El): string[]
function compare(earlier: El, later: El): Difference[]
function make(copies: readonly Saved[], map: Map): Result<Make, { kind: 'not-once'; place: Place; found: number }>
```

Slice 3 adds to it:

```ts
type Place = … | 'sales'
type Kind = … | 'won' | 'buy-now' | 'offer' | 'givvy' | 'failed'
```

And slice 4:

```ts
type Kind = … | 'menu' | 'form'
function make(…): Result<Make, … | { kind: 'all-open' }>
```

And slice 5:

```ts
type Place = … | 'send' | 'send-word'
```

- `copies` come in any order, and `make` takes the latest. In a map, a
  place and a word are each a function from a tree to every spot that
  fits, and a kind says of an example whether it is one.
- The two files of `fakes/captured/` are its face too. `make.json` is a
  `Make` as JSON, which a test reads, typed so, and hands to the fake's
  `attach`. The fake has written again what it reads of one, as
  neither module imports the other, and the type check holds the two
  together there.

## 4. Acceptance

Lines 1 to 5 are slice 2's, and lines 6, 7 and 8 those of slices 3, 4
and 5. Line 1, and what lines 6 to 8 say end to end, is proved in
`e2e/fake-from-capture/`, in Playwright's own Chromium with no
extension, behind `nowhere`. Lines 2 to 4, and the rest of lines 6 to 8,
by unit tests in `src/fake-from-capture/`, in jsdom: on pages, maps and
folders of the tests' own, copied with `page-capture`'s `scrub` and
`fileOf`. Line 1 is in `own-page`, line 2 in `read` and `make`, line 3
in `take-up`, and line 4 in `compare` and `report`.

By hand, for each of lines 6 to 8: the slice reads the owner's copies by
their outlines, writes what it adds into the map of Whatnot's page as
far as "Three later slices" lets it, and runs the command. Its entry
says by what each place, kind, control and field is known, and what the
make is without, and why. With none of it the slice lands all the same.

1. The fake Whatnot serves a page with the structure of the owner's latest saved copy. With the project's own make handed to the fake's `attach`, the live screen at the show's start, read in the browser, holds the make's `page` element for element: name, attributes, order and depth, with a piece of its kind for each line, each product and the auction's state. Beyond that the page holds only what a copy never keeps, as class names and the fake's own script and style, and what the fake draws, marked `data-by-hand`, for a kind that the make lacks. That this copy is the latest in `captures/` no check holds: the second open question. Proved by a test.
2. A copy is read back whole, and the make is of the latest. `read` gives the tree of a page that `scrub` copied, element for element: names, attributes, order and depth, a `div` inside a `p` among them, and each text with its kind and number. A file with no top, and one with a line out of form, is refused with its reason. Of three copies `make` takes its page from the one with the latest top, in whatever order they come, and of two of one minute from the one whose name sorts last. That page is the copy's tree without the children of `lines` and `waiting`. Drawn as Behaviour says, with a show's words, a piece of each kind of line and the auction in the state that the copy shows, and copied again by `scrub`, it compares with the copy it was made of: nothing new, changed, deeper or shallower, and nothing gone outside `lines` and `waiting`. A kind that the latest copy lacks comes from the newest older copy that shows it, named in `from`; one that none shows is in `lacks`. A place found in no element, and one found in two, fails the make with its name and that number. Proved by a test of each.
3. A new saved copy is taken up by one command, with no hand work. In a folder with the make of one copy, and a later copy of the same page with other words and other numbers of lines: one run writes the make and the outline of the later copy and changes no other file; the outline names each place at its line; a second run changes nothing and says so. With no copy it writes nothing, and the exit code is 0. With a file beside them that is no copy, by its name older or later, and with a later copy in which a place is not found, both files stay as they were, the exit code is 1, and what is printed names the file and its reason, or the place. Given two names it writes nothing, and prints each difference between those two. The project's own `fakes/captured/` holds what the command writes from the copies that its make names, in `copy` and in `from`; with no make, it holds nothing. No test runs the line of `package.json`, which writes into the project's own folders: slice 2 runs it once, and its entry says what it printed. All else is proved by a test of each.
4. It says plainly what changed in structure between two saved copies, so that a break is seen before sellers see it (L1). Two copies of one page that differ in every word, class name and id, and in how many lines and products they hold, compare with no difference. One change gives one difference, of its kind and at its place: an element added, one taken out, a role given, an element put around a part, one taken from around it, a text gone from an element, a kind of line not seen before. Three changes give three. 300 lines of chat of four kinds are four elements in the outline, each with how many. The report has each line as Behaviour has it: a difference `In` its part or `Elsewhere`, with its line in the right outline; `Not read` only where the top's number is not 0; the kinds from an older copy and those in no copy; a place at another spot, as where two parts that are not alike changed places and compare the same; a spot whose text is of another kind. Proved by a test of each.
5. The owner's copies are the fake's page. With the owner's copies in `captures/`, slice 2 writes the map of Whatnot's page and runs the command. Its entry under Built gives the copy that the make is of, that every place was found, and the make's `lacks`. That the map's chat is Whatnot's no test can say: the try that ends phase 2 shows it. By hand.
6. The list of sales is taken from the copies. With a map that has `sales`, the make's `page` has a spot for it and none of its children, and there is a piece for each kind of row that the copies show, with a spot for each word that the row has. Two kinds that the map finds by one shape have a piece each; one that only an older copy shows is named in `from`, and one that none shows is in `lacks`. A latest copy without the list, and one with two, fails the make with `sales` and that number. A row of a new shape is one difference, `In the sales`. With a map without `sales` the make has no spot for it and none of the five kinds, in `lacks` neither. End to end, with the project's own make handed to the fake and `everySale` played to 0:35, where a sale of each kind stands, and to its end, where a payment has failed, the page holds the make's `page` as line 1 has it, with a row for each sale: a piece of its kind, or one marked `data-by-hand` where the make lacks it. Where the make has no `sales`, the test holds instead that no list is drawn. Proved by a test of each. The rest by hand.
7. The menu and the form that start an auction are taken from the copies. Of a copy with neither open, a later one with the menu open and a still later one with the form open, the make's `copy` and `page` are the first's. `menu` and `form` are pieces, named in `from`, with a spot for each control and field that the copy shows and none for one it lacks; `product` has its opener's, also where the second row alone has one, and where only an older copy or an open one shows it. Of two copies with the form open the newer gives it. A kind that an open copy alone shows comes from there, with no menu or form in it. With open copies alone `make` answers `all-open`, and the command, the report and `outline.txt` are as Behaviour says. A form with one field more is one difference, `In the form`; a menu with a line of a new shape one, `In the menu`. With a map without the three, the page is the latest copy's, and `lacks` names neither kind. End to end, with the project's own make handed to the fake: whole presses of the second product's opener and of the menu's line open the menu, then the form, each its piece element for element, but for what a field is set to and a list's choices, which are the fake's, or marked `data-by-hand` where the make lacks it. What a control with no spot would open stays shut. Proved by a test of each. The rest by hand.
8. The chat's send button is taken from the copies. With a map that has `send` and `send-word`, the make's `page` has a spot for each, the word's in a text and in a label. A latest copy without the button, though an older one shows it, and one with two, fails the make with `send` and that number. With a map without both the make has neither spot, and is else the same. End to end, with the project's own make handed to the fake: words put in the box by a script, then a whole press of the button, or Enter where the make has no `send`, stand in the chat once, as a line of the kind `say`, and `posts` gives that one line; where it has no `box` that takes words, nothing is posted. Proved by a test of each. The rest by hand.

## 5. Decisions

Each was taken by a helper and can be undone later. "Kept" is as the
owner answered that day.

| Decision | Why | What else was considered |
|---|---|---|
| A place is found by a map, written over what a copy keeps. The map of Whatnot's page is written once, from the owner's copies. Kept, 23 December 2026. | A copy holds no word, class name or id (D12), and no builder has seen the page (L5). A map finds its places again in the next copy; where it does not, that is the break, said by name (L1). | Places marked by a made-up text's number: hand work for every copy. |
| A make is data in a file, and the fake draws it. Kept, 23 December 2026. | A file needs no import between `src/` and `fakes/`: the rules check refuses one way, and `depends` would run in a ring the other. | A function that draws the show: its rules in two modules. |
| The make is kept in the repository, and the command alone changes it. Kept, 23 December 2026. | A take-up is then a change of its own, whose checks show what broke (L1). | The make made anew from `captures/` at each run: a copy of a changed page would fail main as it lands. |
| The latest copy gives the page. A kind it does not show comes from the newest older copy that does, and the report says so. Kept, 23 December 2026. | One press shows one moment: a later copy from a quiet one must not take the `join` line from the fake. | The latest copy alone, and the owner saves again (D1). |
| Copies are compared by their outlines, where how many, which order and a text's kind count for nothing. Kept, 23 December 2026. | Two copies of one page differ in nearly every line, by their numbers alone. | The files compared line by line. |
| A builder reads a copy by its outline, and copies stay whole. Kept, 23 December 2026. | A busy show's copy is more than a session reads (tried). | Long runs cut short: no longer the page. |
| One command, a line of `package.json`'s scripts, with no new dependency. Kept, 23 December 2026. | Line 3. Vite, on the list (D19), runs a module's TypeScript (tried). | A test that writes files. |
| Proved by unit tests, and end to end where the fake serves the make: the done-check runs both. `depends` gains `types`. Kept, 23 December 2026. | All but the fake's drawing is plain data. | Unit tests alone. |
| What the fake asks of a map is left to the tests that hand it the make. Taken, for review, on 2026-12-23. | The fake refuses the first by name, and `page-video`'s test plays the picture. | `make` refusing both: the rule in two places. |
| The list of sales, the menu with the form, and the send button come in slices of their own, in phase 3, each after the fake's, and each lands also where the copies do not show its thing. Taken, for review, on 2026-12-23. | `page-sales`, `page-run` and `page-post`, which need them, are of phase 3, and until the fake's slice is in, it refuses such a make. | In slice 2: phase 2 would wait. Blocked until the copy is in. |
| Kinds of sale that look alike may share one shape. Taken, for review, on 2026-12-23. | Where only a word tells a buy-now from an offer, no copy can (D12), and the fake writes that word itself. | One kind alone given the piece. |
| An open copy gives the menu and the form, never the page. Taken, for review, on 2026-12-23. | A test begins with nothing open, and an open form may leave marks on the whole page, as `aria-hidden` and `inert`. | The menu and the form cut out of the latest copy: those marks would stay. |
| A copy without the list or the send button is not taken up once the map has it, and no older copy lends its own. Taken, for review, on 2026-12-23. | One rule for every place, and nothing lost from the fake in silence (L1). | An older copy's button set into the latest page: a page that no copy shows. |
| `selling` is taken only from an auction with a bid. Taken, for review, on 2026-12-24. | Before the first bid Whatnot shows no bidder: a piece from the newer copy of 00:42:59 would never show who bids. | That copy. As it is, the fake has the bidder's place before a bid too, empty. |
| `join` has the shape of a plain message. Taken, for review, on 2026-12-24. | The owner says that the two may be made alike ([page-chat](page-chat.md#7-open-questions)), and no copy has a line of another make but for badges and links. | `join` in `lacks`, and drawn by hand. |
| `video` is the first of the page's two `video`s. Taken, for review, on 2026-12-24. | It stands under what Whatnot draws over the picture; the other, with an `audio`, stands after that. | The element around both: the auction is in it too. |
| `title` is the text over the tabs of the products, and `watching` the number between the clock and the show's address. Taken, for review, on 2026-12-24. | The first alone has a `title` label, as a text that may be cut does. No copy can tell for certain. | Both left out: `page-auction` would have neither. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D12 for a copy and whose
  `captures/` is; D19 for the command, whose line in `package.json` is
  on a sensitive path ([NISSE.md](../NISSE.md)).
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5.
- [page-capture.md](page-capture.md): "The copy" and "Its form" for
  what `read` reads, Presentation for the top, Interface for what a test
  makes its copies with. A unit test may use `document`; the module's
  other files may not ([eslint.config.js](../../eslint.config.js)).
- [fake-whatnot.md](fake-whatnot.md): the parts and the happenings, for
  the places, the kinds and their words; "A make" for how one is drawn.
  [make.ts](../../fakes/whatnot/make.ts): what the fake reads of a make
  and refuses. [own-make.spec.ts](../../e2e/fake-whatnot/own-make.spec.ts):
  the pattern for line 1, a page read in the browser beside a make.
- For slice 3 [page-sales.md](page-sales.md), "A sale"; for slices 4 and
  5 [page-run.md](page-run.md) and [page-post.md](page-post.md), "The
  way" and Interface; and the answers to the open questions of each.
- [try-capture.md](try-capture.md): "The owner's try" for where the
  copies come from. [types.md](types.md): a result and its reason.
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

**1, the design (2026-12-22), and four looks (2026-12-23):** what the
fake asks of a map, and slices 3, 4 and 5. The copy that `page-post`
asks for must be the latest and show all else in the map.

affects: fake-whatnot, page-post

**2, the fake's pages (2026-12-24).** `pnpm -s captured`, run once on
the owner's eleven copies, printed:

```
whatnot-page-2026-12-24-004301.txt, made 2026-12-24 at 00:43 by Whatnot-helper 0.0.0: 610 elements.
Not read: 2 frames or walled-off parts. What is inside them is in no copy.
The first copy.
Every place found.
From an older copy: selling, from whatnot-page-2026-12-23-210958.txt; sold, from whatnot-page-2026-12-23-211130.txt.
In no copy: notice, idle.
```

- It `lacks` `notice`, as each line of chat is made as a message is,
  and `idle`, as no copy surely shows nothing on sale
  (`docs/QUEUE.md`). The map has no `seller`: no copy shows where.
- `waiting` is found only with the second tab of the products open,
  "Auction". With "Sold" or another open a copy is not taken up.
- The auction is the second of two `section`s over the picture. With a
  bidder and a time it is `selling`, with a bidder alone `sold`, with
  neither and a third text under the item, how many are left, `unsold`.
  "Unpin Product", under one sold, is outside it.

affects: page-video, page-auction
