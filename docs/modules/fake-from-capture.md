---
module: fake-from-capture
state: designed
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
  - {id: 2, kind: build, title: "the fake's pages made from the saved copies", size: M, state: todo}
  - {id: 3, kind: build, title: "the list of sales, taken from the copies", size: S, state: todo, phase: 3}
---

# fake-from-capture: the fake page built from the owner's saved copies

## 1. Purpose

Turns the copies in `captures/` that the owner saved on a show into the pages the fake Whatnot serves, so that tests run against Whatnot's real structure (L5, D12). It says what a new copy changed in that structure. It changes nothing in `captures/`, which is the owner's.

## 2. Behaviour

A library and one command, for builders and tests. It is no part of
the built helper and shows a seller nothing: what the command
prints is read by a builder, a conversation among them, which tells
the owner in words of its own. It reads `captures/`, writes only
`fakes/captured/`, and reaches nothing else.

**A copy read back.** `read` takes a file as `page-capture` wrote
it: the top, then the lines. It gives the top's day and time, its
version, what was taken out, and the page's tree: each element with
its name, its attributes and its children in order, each made-up
text with its kind and number. It goes by the lines' form alone:
an opening, a text, a closing or a whole empty element to a line,
one space to a level. A file with another top, or a line out of
form, is no copy, and the reason gives the line that is out of form.

**The latest copy** is the one whose top bears the latest day and
time; of two made in one minute, the one whose name sorts last.
`README.md` is not read. Every other file of `captures/` is, and
one that is no copy stops the take-up, however old it looks.

**The outline** of a copy is its tree with what is alike folded
into one. Two children of one element are alike when they have the
same name, the same attributes, and children that are alike. What
counts for nothing: the made-up value of a label, an id or a
pointer; a text's kind and number; how many alike there are; their
order. An outline is lines in the copy's own form: an element once
for all that are alike, with how many (`x183`), and a text as the
kinds seen (`Number|Text`). 300 lines of chat fold to one for each
kind of line there is. A builder reads a copy by its outline: a
copy may be megabytes, and its outline a few KB (Built).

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

A difference names the thing by its opening as the outline has it,
or as `a text`; how many elements are inside it; the names from the
root down to it; and its line in the outline, the earlier one for
`gone`. Two copies of one page at two moments differ where the page
did: an item on sale or none, a kind of line not seen before. It
sees no change of order, nor which of several alike changed: where
parts changed places, the report's line of spots says so.

**The map** says how each place that the fake's show needs is found
in a copy, by what a copy keeps: names, attributes, kinds of text,
nesting and order. It never goes by a made-up text's number, which
is another in each copy. The module holds one map, of Whatnot's
page, which slice 2 writes from the owner's copies. `make` takes
any map: a test brings one for a page of its own.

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

The five parts, `lines` and `waiting` are always looked for, and
the other places where Whatnot's page has them. The build may add a
place, a kind or a word; another sort of thing is a design's. The
fake knows only those of the tables. An added word stays as the
copy has it, and a piece of an added kind is never drawn. An added
place that leads to a text or a label stays so too; with one that
leads to an element the fake refuses the make, so such a place
waits for a slice of `fake-whatnot`, as `sales` does below.

Two things the fake asks of a map. No other place lies in the
`auction` part, or is that part, since it gives way to another
piece at each state: such a make the fake refuses, and names the
place. And the `video` part holds a `video`, or is one: with none
there, no picture plays. Neither `make` nor the command looks for
these two. A take-up that breaks the first fails line 1's test, and
one that breaks the second fails
[page-video's](page-video.md#4-acceptance) (its line 6).

**The make** is what the fake draws from, as data:

- `page`: the latest copy's whole tree, the children of `lines` and
  of `waiting` taken out, with a spot for each place.
- A piece for each kind: one example with its tree, and a spot for
  each of its words. It is the latest copy's where that copy shows
  the kind. Else it is from the newest older copy that does, and
  `from` names that copy. A kind that no copy shows has no piece,
  and `lacks` names it.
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
it, made-up texts and all. Drawing is the fake's, which adds what it
needs to run and draws a kind with no piece as a guess of its own,
marked so (["A make"](fake-whatnot.md#2-behaviour)): this module
draws only in its own tests, to prove line 2.

**The list of sales** is not in the map of slice 2: slice 3 adds it,
once the fake can draw it
([its slice 5](fake-whatnot.md#2-behaviour)), for
[page-sales](page-sales.md#3-interface). All above holds with it.

| Place | It is |
|---|---|
| `sales`, the last in the table's order | the element whose children are the show's sales, and a part of the fake's, its sixth |

| Kind | Cut from a copy | Its words, each where the row has it |
|---|---|---|
| `won`, `buy-now`, `offer`, `givvy` | one child of `sales`: an auction's sale, a buy-now, an offer taken, a givvy | `buyer`, `item`, `number`, `price`, `kind`, `order`, `payment` |
| `failed` | one child of `sales` whose payment has failed | the same |

- `page` is without the children of `sales` too, a heading among
  them. The outline still shows them all.
- A copy holds no word, so kinds of sale that differ by a word alone
  are one shape in it. The map may take one shape for several kinds:
  each then has a piece, and the fake puts the kind's own word in it.
  Which shape is which kind slice 3 has from the copies and from the
  owner's answers to
  [page-sales' questions](page-sales.md#7-open-questions). A kind
  that neither tells is in `lacks`.
- A map may be without `sales`, and then the five kinds are not in
  `lacks` either. Whatnot's is so where the latest copy, as slice 3
  finds it, shows no list, or nobody can tell which element it is.
- A map that has it looks for it in every latest copy, as for any
  place, also where the owner answers that the list comes only with
  the first sale. A copy from before that sale is then not taken up,
  and the make stays, with its sales. What else such a copy changed,
  the command says when given two names; the next copy with a sale in
  it is taken up.
- `number`, an item's own number, is a word that the fake does not
  have: it stays as the copy has it, the same in each row of a kind
  (`docs/QUEUE.md`).

**The command.** `pnpm -s captured` takes the latest copy up:

| It finds | It does | Exit code |
|---|---|---|
| no copy in `captures/` | says so | 0 |
| that `fakes/captured/` is what it would write | says so | 0 |
| a file that is no copy | names the file and its reason, with the line that is out of form | 1 |
| a place that the map does not find once | names the place, and how many elements fit | 1 |
| otherwise | writes the two files, and prints the report | 0 |

It writes `fakes/captured/make.json`, the make, and
`fakes/captured/outline.txt`, the latest copy's outline with each
place named at its line. Wherever it writes nothing, both stay as
they were. A copy that lands in `captures/` changes nothing until
the command is run. Given two files' names, it changes nothing and
prints the comparison of those two.

**The report**, of a take-up, with each line only where it has
something to say:

```
whatnot-page-2026-12-22-184530.txt, made 2026-12-22 at 18:45 by Whatnot-helper 0.1.0: 4310 elements.
Not read: 2 frames or walled-off parts. What is inside them is in no copy.
Against whatnot-page-2026-12-20-101500.txt: 2 differences.
1. In the chat, deeper: <div role="log"> with 24 inside, now inside a new <section>. At html > body > main > div, line 99 of the later outline.
2. Elsewhere, gone: a text. At html > body > nav > span, line 12 of the earlier outline.
Every place found.
From an older copy: idle, from whatnot-page-2026-12-20-101500.txt.
In no copy: sold, unsold.
At another spot: seller, watching.
Another kind of text: left, in selling: Time before, Text now.
```

The copy it is set against is the one the make was of before; the
first take-up says `The first copy.` there, and one with no
difference `The same structure.` A difference is `In` the part of
the fake's five in which it lies, as the map finds that part, or
`In the sales` once the map has them, and `Elsewhere` outside them
all. The last two lines name each place
whose spot in `page` is not the one of the make before, to be looked
at and no fault, and a word's spot whose made-up text is of another
kind than in the make before.

**What it leaves to others.**

- Drawing a make in the browser, the show played into it, that a
  word stays text there (D15), class names for `rename` to change,
  what is drawn for a kind that a make lacks, and refusing a make
  that cannot be drawn: `fake-whatnot`, which does all of it.
- Which line of a copy is which, where the copies cannot tell: the
  owner's to say. Slice 2 asks, with what the copies show.
- A state that no copy shows, as an item just sold; the words of
  Whatnot's own, of which a copy has none: `docs/QUEUE.md`. Who runs
  the command when a copy lands: the conversation that adds it, as
  the owner settled in the second open question.
- A copy saved while sales are on the screen, a failed payment among
  them: `page-sales` asks the owner for it.
- Whether a copy is clean: `pnpm -s rules`.

## 3. Interface

Its face is `src/fake-from-capture/index.ts`, which slice 2 writes,
linking each name here to its source.

```ts
function read(name: string, text: string): Result<Saved, { kind: 'no-top' } | { kind: 'bad-line'; line: number }>
type Saved = { name: string; made: string; version: string; took: Took; root: El }
type El = { name: string; attrs: Record<string, string>; kids: (El | Txt)[] }
type Txt = { text: 'Text' | 'Number' | 'Money' | 'Time'; n: number }

function outline(root: El): string[]
function compare(earlier: El, later: El): Difference[]
type Difference = { what: 'new' | 'gone' | 'changed' | 'deeper' | 'shallower'; thing: string; now?: string; inside: number; way: string[]; line: number }

function make(copies: readonly Saved[], map: Map): Result<Make, { kind: 'not-once'; place: Place; found: number }>
const whatnot: Map                      // of Whatnot's page, from the owner's copies
type Map                                // for each place, each kind and each word: how it is found in a tree
type Make = { copy: string; page: Piece; pieces: Partial<Record<Kind, Piece>>; from: Partial<Record<Kind, string>>; lacks: Kind[] }
type Piece = { tree: El; spots: Record<string, Spot> }
type Spot = { way: number[]; label?: string }
type Place = 'head' | 'video' | 'chat' | 'auction' | 'lineup' | 'title' | 'seller' | 'watching' | 'lines' | 'box' | 'waiting'
type Kind = 'say' | 'join' | 'notice' | 'product' | 'selling' | 'sold' | 'unsold' | 'idle'
```

Slice 3 adds to it:

```ts
type Place = … | 'sales'
type Kind = … | 'won' | 'buy-now' | 'offer' | 'givvy' | 'failed'
```

- `Result` is `types`', `Took` is `page-capture`'s. `made` is the
  top's day and time, as `2026-12-22 18:45`. `copies` come in any
  order, and `make` takes the latest.
- The two files of `fakes/captured/` are its face too.
  `make.json` is a `Make` as JSON, which a test reads, typed as this
  module's `Make`, and hands to the fake's `attach`. No file of
  `src/` imports the fake, and the fake imports none of this
  module's: it has written again what it reads of a `Make`, `page`
  and `pieces`. The type check holds the two together where a test
  hands a make over.
- `pnpm -s captured` is a line of `package.json`'s scripts.

## 4. Acceptance

Lines 1 to 5 are slice 2's, and line 6 is slice 3's. Line 1, and what
line 6 says of it, is proved end to end in `e2e/fake-from-capture/`, in Playwright's own Chromium with no
extension loaded, behind `nowhere`. Lines 2 to 4, and the rest of line 6, are proved by unit
tests in `src/fake-from-capture/`, in jsdom: on pages the tests
make and copy with `page-capture`'s `scrub` and `fileOf`, with maps
of the tests' own, and on folders the tests make. The build names
each test's file. Line 5 needs the owner's copies in `captures/`
([try-capture.md](try-capture.md#4-acceptance), line 4): the first
open question holds the build until the owner says that they are in,
and a helper that still finds none reports the slice blocked.

1. The fake Whatnot serves a page with the structure of the owner's latest saved copy. With the project's own make handed to the fake's `attach`, the live screen at the show's start, read in the browser, holds the make's `page` element for element: name, attributes, order and depth, with a piece of its kind for each line, each product and the auction's state. Beyond that the page holds only what a copy never keeps, as class names and the fake's own script and style, and what the fake draws, and marks `data-by-hand`, for a kind that the make lacks. That the make's page is that of the copy it names is lines 2 and 3. That this copy is the latest in `captures/` holds from each run of the command, and no check holds it: the second open question. Proved by a test.
2. A copy is read back whole, and the make is of the latest. `read` gives the tree of a page that `scrub` copied, element for element: names, attributes, order and depth, a `div` inside a `p` among them, and each made-up text with its kind and number. A file with no top, and one with a line out of form, is refused with its reason. Of three copies `make` takes its page from the one with the latest top, in whatever order they come, and of two of one minute from the one whose name sorts last. That page is the copy's tree without the children of `lines` and `waiting`. Drawn as Behaviour says, with a show's words, a piece of each kind of line and the auction in the state that the copy shows, and copied again by `scrub`, it compares with the copy it was made of: nothing new, changed, deeper or shallower, and nothing gone outside `lines` and `waiting`. A kind that the latest copy lacks comes from the newest older copy that shows it, named in `from`; one that none shows is in `lacks`. A place found in no element, and one found in two, fails the make with its name and that number. Proved by a test of each.
3. A new saved copy is taken up by one command, with no hand work. In a folder with the make of one copy, and a later copy of the same page with other words and other numbers of lines: one run writes the make and the outline of the later copy and changes no other file; the outline names each place at its line; a second run changes nothing and says so. With no copy it writes nothing, and the exit code is 0. With a file beside them that is no copy, by its name older or later, and with a later copy in which a place is not found, both files stay as they were, the exit code is 1, and what is printed names the file and its reason, or the place. Given two names it writes nothing, and prints each difference between those two. The project's own `fakes/captured/` holds what the command writes from the copies that its make names, in `copy` and in `from`; with no make, it holds nothing. The line of `package.json` no test runs, since it writes into the project's own folders: the slice that writes it runs it once, and says under Built what it printed. All else is proved by a test of each.
4. It says plainly what changed in structure between two saved copies, so that a break is seen before sellers see it (L1). Two copies of one page that differ in every word, class name and id, and in how many lines and products they hold, compare with no difference. One change gives one difference, of its kind and at its place: an element added, one taken out, a role given, an element put around a part, one taken from around it, a text gone from an element, a kind of line not seen before. Three changes give three. 300 lines of chat of four kinds are four elements in the outline, each with how many. The report has each line as Behaviour has it: a difference `In` its part or `Elsewhere`, with its line in the right outline; `Not read` only where the top's number is not 0; the kinds from an older copy and those in no copy; a place at another spot, as where two parts that are not alike changed places and compare the same; a spot whose text is of another kind. Proved by a test of each.
5. The owner's copies are the fake's page. With the owner's copies in `captures/`, slice 2 writes the map of Whatnot's page and runs the command. Its entry under Built gives the copy that the make is of, that every place the map looks for was found, and the make's `lacks`. That the map's chat is Whatnot's chat no test can say: slice 2 goes by the copies and the owner's answers, and the try that ends phase 2 shows it. By hand.
6. The list of sales is taken from the copies. With a map that has `sales`, the make's `page` has a spot for it and none of its children, and there is a piece for each kind of row that the copies show, with a spot for each word that the row has. Two kinds that the map finds by one shape have a piece each; one that only an older copy shows is named in `from`, and one that none shows is in `lacks`. A latest copy without the list, and one with two, fails the make with `sales` and that number. A row of a new shape is one difference, `In the sales`. With a map without `sales` the make has no spot for it and none of the five kinds, in `lacks` neither. End to end, with the project's own make handed to the fake and `everySale` played to 0:35, where a sale of each kind stands, and to its end, where a payment has failed, the page holds the make's `page` as line 1 has it, with a row for each sale: a piece of its kind, or one marked `data-by-hand` where the make lacks it. Where the make has no `sales`, the test holds instead that no list is drawn. Proved by a test of each. By hand: slice 3 reads the owner's copies by their outlines, writes `sales` into the map of Whatnot's page where the latest shows the list, and runs the command. Its entry under Built says by what the list and each kind are known, and which kinds the make lacks. Where the latest copy shows no list, or nobody can tell which element it is, the map stays without it, the entry says so, and the slice lands all the same.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-22. The module shows a seller nothing, and each can be
undone later.

| Decision | Why | What else was considered |
|---|---|---|
| A place is found by a map, written over what a copy keeps. The map of Whatnot's page is written once, from the owner's copies. Taken, and kept, as the owner answered on 23 December 2026. | A copy holds no word, class name or id (D12), and no builder has seen the page (L5): nothing can find the chat in one by a rule known beforehand. A map by structure finds its places again in the next copy, with no hand work. Where it does not, that is the break, said by name (L1). | Places marked by a made-up text's number: hand work for every copy. Marks carried from one copy to the next by lining the two up: wrong without a word where the lining-up slips. |
| A make is data in a file, and the fake draws it. Taken, and kept, as the owner answered on 23 December 2026. | The fake keeps show and structure apart for this ([fake-whatnot.md](fake-whatnot.md#2-behaviour)). A file needs no import between `src/` and `fakes/`: the rules check refuses one way, and `depends` would run in a ring the other. Drawn by script, a `div` stays inside its `p` (tried). | A function from where the show stands to a page: the show's rules in two modules. The copy served as HTML, which moves what HTML forbids. |
| The make is kept in the repository, and the command alone changes it. Taken, and kept, as the owner answered on 23 December 2026. | A copy lands by a conversation that adds it for the owner and builds nothing ([try-capture.md](try-capture.md#7-open-questions)). A take-up is then a change like any other, whose checks show what broke before a seller meets it (L1). | The make made anew from `captures/` at each run: a copy of a changed page would fail main as it lands, with nobody there to mend it. |
| The latest copy gives the page. A kind it does not show comes from the newest older copy that does, and the report says so. Taken, and kept, as the owner answered on 23 December 2026. | One press shows one moment: no copy has an item on sale and none on sale. The owner's two are a quiet show and a busy one. A later copy from a quiet moment must not take the `join` line from the fake. | The latest copy alone, with the owner to save again at a better moment (D1). |
| Copies are compared by their outlines, where how many, which order and a text's kind count for nothing. Taken, and kept, as the owner answered on 23 December 2026. | Two copies of one page differ in nearly every line, by their numbers alone. Folded, two such copies came out the same, and each change of structure gave one line (tried). | The files compared line by line. Counts kept: every show has others. Order kept: lines of chat come in any order. |
| A builder reads a copy by its outline, and copies stay whole. Taken, and kept, as the owner answered on 23 December 2026. | A busy show's copy is megabytes, more than a session reads; its outline was a few KB (tried). Nobody mends a copy, and git takes a file of that size. | Long runs cut short in the copy: `page-capture`'s to do, and the copy would no longer be the page. |
| One command, a line of `package.json`'s scripts, with no new dependency. Taken, and kept, as the owner answered on 23 December 2026. | Line 3. The project's commands are pnpm's. Vite, on the list (D19), ran a module's TypeScript from a plain command (tried). `package.json` is a sensitive path: that slice is worth a coder's look. | A test that writes files when told to. A script outside the module's own files. |
| Proved by unit tests, and end to end where the fake serves the make: the done-check runs both. `depends` gains `types`. Taken, and kept, as the owner answered on 23 December 2026. | Reading, folding, comparing and making are plain data, and jsdom draws a tree for the round trip. That the fake serves the make needs the fake. A result is `types`'. | Unit tests alone, as the done-check stood: line 1 would be proved with no fake in it. |
| That a map's `auction` holds no other place, and its `video` part a `video`, is left to the tests that hand the fake the make. Taken, for review, on 2026-12-23. | The fake refuses the first by name already, and a second check here would be its rule in two places. The second is what `page-video` stands on, whose test on the project's make plays the picture. A take-up is a change whose checks show what broke. | `make` refusing both, each with a reason of its own: said sooner, at the command. |
| The list of sales comes in a slice of its own, in phase 3, after the fake's; and that slice lands also where the latest copy shows no list. Taken, for review, on 2026-12-23. | `page-sales` needs it and is of phase 3, and until the fake's slice 5 is in, the fake refuses a make with the place. Every reader of phase 3 depends on this module: one that waited for a copy with sales would hold up those that need none. `page-sales` 2 looks for the place itself before it builds. | In slice 2: phase 2 would wait for the fake's list. Blocked until the copy is in: `page-lineup` and `page-auction` would wait with it. |
| Kinds of sale that look alike may share one shape. Taken, for review, on 2026-12-23. | Where only a word tells a buy-now from an offer, no copy can (D12), and the fake writes that word itself. | One kind alone given the piece: the others drawn as the builders' guess, though their shape is known. |
| A copy without the list is not taken up once the map has `sales`, whenever the list comes. Taken, for review, on 2026-12-23. | One rule for every place, and no sales lost from the fake in silence (L1). The comparison of two files still says what else changed. | None found let through for this one place: a quiet copy would take the list from under `page-sales`' tests. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D12 for what a copy
  is and whose `captures/` is; D19 for the command.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5.
- [page-capture.md](page-capture.md): "The copy" and "Its form" for
  what `read` reads, Presentation for the top, word for word, and
  Interface for `scrub`, `fileOf` and `Took`, with which a test
  makes its copies. A unit test may use `document`; the module's
  other files may not ([eslint.config.js](../../eslint.config.js)).
- [fake-whatnot.md](fake-whatnot.md): the live screen's five parts
  and the show's happenings, from which the places, the kinds and
  their words are taken; "A make" for how the fake draws one and
  what it refuses; the changes of structure.
  [make.ts](../../fakes/whatnot/make.ts): what it reads of a make,
  and its refusals. [own-make.spec.ts](../../e2e/fake-whatnot/own-make.spec.ts):
  the pattern for line 1, a page read in the browser beside a make.
- [page-sales.md](page-sales.md): "A sale", and its open questions,
  whose answers slice 3 reads: where the list is and how a row reads.
- [try-capture.md](try-capture.md): "The owner's try" for where the
  copies come from. [types.md](types.md): a result and its reason.
- [tools/checks/rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture` reads `captures/` alone, and a file of `src/` stays
  in its module. [eslint.config.js](../../eslint.config.js) leaves
  `fakes/captured/` unread: only what the command writes goes there.
- [NISSE.md](../NISSE.md): `package.json` and `captures/**` are
  sensitive paths.
- The shelf holds nothing for this module.

## 7. Open questions

### Are your saved copies of Whatnot's page in the project? This part makes the page that the builders test on from the copies of your try of the Capture button: one from a private show, and one from a real show with chat and an auction running. It cannot be built before a copy is in, so it waits for your answer.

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

**1, the design of fake-from-capture (2026-12-22).** Every section
written, with no copy in `captures/` yet: from the designs of
`page-capture`, `fake-whatnot` and `try-capture`, and three lines
of `docs/QUEUE.md`. No code landed. Tried outside the repository,
on Node 22.24.0, jsdom 31.3.0 and Chromium 159 with Playwright
1.63.0, with a throwaway scrubber as `page-capture`'s design has it
and a made-up busy page. A copy of 1.64 MB and 42,170 elements was
read back in 0.04 s and folded in 0.04 s, to an outline of 212
lines, 3.7 KB. Two copies of one page, with 300 and 800 lines of
chat, compared the same; a quiet moment against a busy one gave six
differences, all in the auction and the chat; each of seven changes
of structure gave one line. A make of a copy with 300 lines of chat
was 25 KB. Drawn by script in Chromium at a whatnot.com address and
copied again, its page compared with the first copy as line 2 says.
What answered that address the trial's record does not say. So the
drawing was tried once more as the branch took main in, behind a
proxy that led nowhere, the address answered by Playwright's route:
1,212 elements came back as drawn, a `div` in its `p`, and the page
asked for nothing else.
Vite 8.4.4 ran a module's TypeScript from a plain command in 0.1 s.
The three draft lines are lines 1, 3 and 4; lines 2 and 5 are new.
The done-check gained the end-to-end test, and `depends` `types`.
Two lines left `docs/QUEUE.md`, one there was put right, and four
went there.

affects: fake-whatnot

**The look after fake-whatnot 4 (2026-12-23).** The fake draws a
make as this design has it, and its tests prove that on a make of
their own. Read against its code, five things were put right here:
what the fake asks of a map, what becomes of a place, a kind or a
word that the build adds, that the show's words come in the fake's
own wording, how `make.json` is typed, and that the drawing is there
and no longer to come. Who sees a map that breaks what the fake asks
is a decision of its own. An empty element's one line was named under
"A copy read back", as `page-capture` writes it. No slice was added,
and slice 2 stays as it was.

**The look after page-sales 1 (2026-12-23).** `page-sales` asks for a
place whose children are the sales, and for a piece for each make of
row, and no slice here built them. Slice 3 was added for it, in phase
3, with what Behaviour, Interface and line 6 say of it, in the names
that `fake-whatnot`'s slice 5 draws. Three decisions were taken. Slice 2
stays as it was. No code landed, and nothing was tried.
