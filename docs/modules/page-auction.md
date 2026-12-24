---
module: page-auction
state: approved
approved: 2026-12-24
kind: page-reader
phase: 3
order: 3
depends: [types, lifecycle, page-health, fake-whatnot, fake-from-capture]
files: [src/page-auction/**, e2e/page-auction/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-auction/ && pnpm -s e2e e2e/page-auction/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-auction", size: S, state: landed}
  - {id: 2, kind: build, title: "reading the running auction", size: S, state: todo}
  - {id: 3, kind: build, title: "the show's title, and the item's own number", size: S, state: todo}
  - {id: 4, kind: build, title: "who bought it, and the two rules, for the reader of the sales", size: S, state: todo}
---

# page-auction: the auction that is running

## 1. Purpose

Reads from Whatnot's page what is on sale now: the item, the time left, the top bid, how many are watching, and when it sells and to whom. It gives the show's title too. It reads only.

## 2. Behaviour

A library in the page's script, which others call: `status-block`,
`run-sheet`, `page-run`, `show-log` and `page-sales`. It has no words
of its own, keeps nothing past the page, changes nothing in Whatnot's
page, and sends nothing. It gives three things, each by itself: what is on
sale, by `read`, how many are watching, by `watching`, and the show's
title, by `titled`.

**The place** is one, `stage`: the element of Whatnot's page that
holds the auction, there whether or not something is on sale, and
found again by the same signs in each state. The reader knows it,
and what stands in it, by what a saved copy keeps: a role, a label,
names, nesting and the kind of a text, never a class name (L1). Slice 2
writes the finder from what the owner's copies show (line 7): in all
eleven the place is there once, also with another tab than "Auction"
open. The reader sets a need for the part `auction` with
[page-health](page-health.md#2-behaviour), which looks for the place,
and says when it is lost and when it is back.

**What it tells.** `read` hands a listener one of five states, as
plain data ([types.md](types.md#2-behaviour)). In the place stand an
item and a price in every copy. What stands with them tells the state:

| State | When | With it |
|---|---|---|
| `selling` | a time stands there, with a bidder or with none yet | the item, its own number or `null`, the time left, the price |
| `sold` | a bidder, and no time | the item, its own number or `null`, the buyer, the price |
| `unsold` | neither, and the state told right before was `selling`, of this item and with no bidder | the item |
| `idle` | neither, in any other case | |
| `unread` | the place is not found, or what stands in it is none of these | |

- **`unsold` takes having seen the auction.** Whatnot has no word for
  it: the time goes, and the item stands there as any does that is not
  on sale (the third open question). Told by the shape alone, a
  product that waits there for its auction would be called unsold, and
  `run-sheet` would pass it over. So it is `idle` after a reload, after
  `unread`, and where there was a bid but no sale was shown. Once told,
  `unsold` stands for as long as that item stands there so. How many
  are left tells nothing.
- A bidder whose name is empty is none.
- A listener is told once within `read`, whatever stands, read from
  the page in that moment. After that it is told at each change of
  what it was told last, once for one word of the page, however much
  changed in it. The same words put in anew, and a word that the
  reader does not give, as who bids, are told to nobody.
- **It never takes "cannot tell" for "nothing on sale".** Whoever
  starts an auction may take `sold`, `unsold` and `idle` to mean that
  none runs, and `unread` never (D16, L3).
- **An auction ends when Whatnot takes its time away,** not when the
  time is out. A late bid may add time, and the time may stand at nothing
  for a moment: it is `selling` until the page says otherwise. The
  reader has no clock of its own for it.
- An end that Whatnot does not show is not made up: should the next
  item be on sale there at once, the listener hears that item, and
  nothing of how the last one ended. `page-sales` finds that sale in
  Whatnot's own list, once the seller opens it.
- **When what stands there cannot be read,** each listener is told
  `unread` in that same turn, so that no old price or time goes on
  showing as if it were new. The reader asks `whole`, which finds the
  place lost, since its finder takes the element only where it can be
  read. It is back within a second of being readable, and after five
  seconds `page-health`'s line names it (Presentation). Where a second
  element that fits comes elsewhere in the page, `page-health` sees it
  at its next look, and `unread` is told within a second. An element
  made anew in one turn, with the same words in it, tells nothing.

**How it reads a word.** The item is the characters of its texts, with
the white space at the ends gone and each run of it one space. A
picture gives none, and an empty item is none. The time left, the
price and the number watching are each a **figure**: of the text at its
spot, the one word that holds a digit, as Whatnot writes it. For the price, a currency's sign that stands a
space away belongs to it. For the time, which may be written in
several words, it is all from the first word with a digit to the last.

| The text | The figure |
|---|---|
| the time: `00:26`, `30`, `15s` | itself |
| the time: `Ends in 1m 5s` | `1m 5s` |
| `Top bid $17`, `Sold for $17` | `$17` |
| `17 €` | `17 €` |
| `1.2K watching` | `1.2K` |
| `Sold`, with no digit; the price `3 bids $17`, with two such words | none: the state cannot be read |

The price while selling is the one that stands: the top bid, or the
opening price before the first.

**The item's own number.** While an item is on sale, and once it is
sold, Whatnot puts a number after its name: `$5 As Seen` in the list
reads `$5 As Seen #23` there (the second open question). So in
`selling` and `sold` a last word of `#` and digits, with a name before
it, is no part of the item: the item is the name that the list has.
Only one such word is taken: `Lot #5 #23` is `Lot #5`. With no time and
no bidder Whatnot shows no number, and the name is left whole. Slice 2
gives the item so. The number, as `#23`, or `null` where the name ends
in none, slice 3 gives in `selling` and slice 4 in `sold`.

**Who bought it**, slice 4's, is for `page-sales`, which tells an
auction's sale from `sold` alone. In the place the bidder is a picture,
or letters that stand for one, and beside it two texts: the name, then
Whatnot's words, as "won!". So it is in each of the five copies that show
a bidder, and the owner's answer gives the order. The buyer is the first
of the two, whole, its white space as an item's; the words after it are
not looked at. With one text there, or three, the name cannot be told, and
the state is `unread`. An empty name is no bidder, so `sold` always has a buyer.
It is a person's name: who hears it treats it so (D3, D17). While the
auction runs nobody is told who bids.

**Two of these rules are lent**, by slice 4, so that an item and its sale
read alike: `priceIn` gives the figure of a price in a text, or `null`
where there is none or there are two, and `itemIn` parts a name from the
number after it. They take a text and no page. Whether Whatnot puts a
number after the name there is the caller's to know, since `itemIn` takes
it off whatever it is handed.

**How many are watching** stands elsewhere on Whatnot's page, and the
auction does not wait for it. `watching` tells a listener the figure
at once, and again when it is another, by a look once a second. Where
the number is not found exactly once, or has no figure, it tells
`null`. No line names that, and the auction reads on.

**The show's title**, slice 3's, is for `show-log`, which names a show
by it. `titled` works as `watching` does: at once, again when it is
another, by a look once a second, and `null` where it is not found
exactly once or is empty, with no line. The title is the characters of
its text, or of its label, read as an item's are.

**One reading of the auction serves every listener.** It starts with
the first and stops with the last: no line in `shell`'s list. A
listener that throws, within `read` or later, keeps no other from
hearing and stops nothing: its error is handed to the browser as an
uncaught one of the script's own world.

**It ends** for a listener when that listener's life does, or at the
function that `read`, `watching` or `titled` gave back. On a life that
is over none of them sets anything.

**What it leaves to others.**

- What shows while the state is `unread` or the number watching is
  `null`: `status-block`'s. What a row of runs does then: `run-sheet`'s.
- What is next: `run-sheet` puts this together with `page-lineup`.
- Who bids while an auction runs: nobody has asked, and it would be one
  more field here. A sale's lasting identity, that it is told once, and
  every sale that is no auction's: `page-sales`'.
- The time of day of each change: `show-log`'s, as it hears it.
- An auction inside a frame or a shadow root, a time drawn with no
  text, and a page where two elements fit: nothing is built on a
  guess (line 7), and it is a design's to mend.

## 3. Interface

Its face is `src/page-auction/index.ts`, which slice 2 writes, and to
which slice 3 adds `titled` and the `number` of `selling`, and slice 4
the rest. The build links each name here to its source.

```ts
function read(life: Life, hear: (event: Auction) => void): Stop
type Auction = PageEvent<'auction', Now>
type Now =
  | { state: 'selling'; item: string; number: string | null; left: string; price: string } // number: slice 3
  | { state: 'sold'; item: string; number: string | null; buyer: string; price: string } // number, buyer: slice 4
  | { state: 'unsold'; item: string }
  | { state: 'idle' }
  | { state: 'unread' }

function watching(life: Life, hear: (event: Watching) => void): Stop
type Watching = PageEvent<'watching', { count: string | null }>

function titled(life: Life, hear: (event: Titled) => void): Stop // slice 3
type Titled = PageEvent<'titled', { title: string | null }>

function priceIn(text: string): string | null // slice 4, with the next
function itemIn(text: string): { item: string; number: string | null }
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  A caller hands in the life that `shell` started it with, or a part
  of it.
- Its part with `page-health` is `auction`, which that list has. The
  finder gives, under the name `stage`, every element that fits.
- `page-run` looks before a press by `whole('auction')`, and learns
  by `read` whether an auction runs, and after the press that it began.
- `buyer`, the `number` of `sold`, `priceIn` and `itemIn` are what
  [page-sales asked](page-sales.md#3-interface). Of an empty text
  `itemIn` gives an empty item.
- It grows by a field of a state, which changes nothing for who does
  not read it. A new state is a design's: each `switch` has to meet it.
- A unit test of a module that hears the auction gives a stand-in for
  `read`, which hands it states of the test's own, `unread` among them.

## Presentation

A person reads no word of this module's. While the auction is off
they read `page-health`'s line, in `screen`'s notice, in the words
that the owner settled in [its doc](page-health.md#presentation):
`Off: the auction. The helper cannot find what it needs for it on
Whatnot's page. Use Whatnot's own screen for it.` The first open
question asks when the place is there to be found.

## 4. Acceptance

Slice 2 does lines 1 to 7, slice 3 line 8, slice 4 line 9. All but line 7 are proved
by unit tests in `src/page-auction/`, in jsdom under Vitest's fake
clock, on the real `lifecycle` and `page-health`, on pages that the
tests make in the shapes that the copies show. Where a line says so,
it is proved too end to end in `e2e/page-auction/`: in Playwright's
own Chromium with no extension loaded, behind `nowhere`, with the
project's own make handed to the fake, and `read`, `watching` and
`titled` called from a bundle of the test's own in a world of its own,
as [page-video's](page-video.md#4-acceptance) does. The build names
each test's file.

1. While an auction runs, the item, the time left and the top bid are given out as they change. With an auction on the page, `hear` is called within `read`, once: `selling`, with the item, the time left and the price. A turn after the time's own characters change, after another price is put in, and after both in one turn, it is told once each, with what then stands. The same after the time goes up. With the time at nothing it is still `selling`. After the same words are put in anew, and after a word that is not given changes, it is not called. It is `selling` with a bidder, with none and with an empty one. Each text of Behaviour's table gives its figure. `$5 As Seen #23` is the item `$5 As Seen`, `Lot #5 #23` is `Lot #5`, and `#23` alone, `Field 38` and `A #7 b` stay whole. An item that would be markup comes as its own characters. A listener set in the turn of a change, before the page's word of it, is told the new state, and the one before it hears it once. What `hear` is handed comes back the same from a structured clone. End to end, the standard show moved second by second from 0:20 to 0:49: `hear` is told the first item, `$1`, `$4`, `$10` and `$17` as each comes, and each second left, and the fake was asked for no page. Proved by a test of each.
2. When it ends, it says whether it sold, and for how much. A turn after the running auction gives way to the shape of one sold, `hear` is told `sold`, with the item, without its number, and the price. After one with no bidder gives way to the same item with no time, `unsold`, with the item, `Lot #5` after `Lot #5 #23`; it is not told again when how many are left changes, goes or comes, and a listener set then is told `unsold` too. Where the next item is on sale there in the same turn, `hear` is told that item, `selling`, and no end. End to end: at 0:50 `sold`, the first item for `$17`; at 1:25 `unsold`, the second item. Proved by a test of each.
3. When nothing is on sale, it says so. With an item and a price, no time and no bidder, `hear` is told `idle` within `read`, with how many are left and without. It is told `idle` too when that shape comes after `sold`, after `unread`, after an auction that had a bidder, and with another item than the one that was on sale or unsold. End to end: a `read` begun at 1:26, on the second item unsold, is told `idle`; and at the start, at 0:55 and at 1:30 `hear` is told `idle` where the make has a piece for it, else `unread`. Proved by a test of each.
4. When it cannot tell, it says that, and never that nothing is on sale. With no element that fits, with two, with a shape that is none of Behaviour's, with an empty item, and with a text that has no figure: `hear` is told `unread` within `read`, once, `whole` says no for `auction`, and at five seconds of the clock `health` hears `auction` off, with its line as Presentation has it, word for word. When the place is taken out, or what stands in it becomes such a thing, while an auction is read, `hear` is told `unread` in that same turn, once; when a second element that fits comes, within a second of the clock. Once it can be read again, within a second of the clock `hear` is told what stands, and where that was before five seconds no part was called off. After the place is taken out and another with the same words put in, in one turn, `hear` is not called, and the next change in the new one is told. End to end, during the first auction: after the fake's `remove` of the auction, and after its `remake`, `hear` is told `unread`; after `restore`, what stands; after `rename`, the next second is told. Proved by a test of each.
5. How many are watching is given out by itself. With the number on the page, `hear` is told it within `watching`, once, as Whatnot writes it, and within a second of the clock after it changes. With no such place, with two, and with one that has no digit, it is told `null`, `read` tells the auction all the same, and `health` hears no part off. With no auction to be found, `watching` still tells the number. End to end: 41 and the joins of the standard show, at its start and at 0:40. Proved by a test of each.
6. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though the auction goes on, not with `unread` either. The same for `watching`. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `auction`, and the module has no observer and no timer set. On a life that is over neither function sets or calls anything. Where a listener throws, within `read` and at a change, `read` gives back its function, the other listener is told the same, the next change still comes to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each.
7. It reads the auction of Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt`, `make.json` and the map in `src/fake-from-capture/whatnot.ts`, and of the copy of 24 December 2026 at 00:42:59 the auction's place, which alone with that of 23 December at 20:56:14 shows one before its first bid. Its entry under Built says by what it knows `stage`, each state, each word in them, and the number watching. It builds whether or not the make has a piece for `idle`, which slice 6 of `fake-from-capture` adds (line 3). Should a later make have no `auction`, or no piece for `selling`, `sold` or `unsold`, or should two of them no longer be told apart by shape, it builds nothing and reports the slice blocked: what to read is then a design's to say. Where the make has no `watching`, `watching` tells `null` there, the entry says so, and line 5 is proved end to end by that `null`. That it is so on a real show, before its first auction, with a late bid and with an auction that nobody bids on, is the owner's try that ends phase 3. By hand.
8. It gives the show's title, and the item's own number. With the title on the page, in a text or in a label, `hear` is told it within `titled`, once, and within a second of the clock after it changes. With no such place, with two, and with an empty one, it is told `null`, `read` and `watching` tell what they told, and `health` hears no part off. With no auction to be found, `titled` still tells the title. One that would be markup comes as its own characters. What line 6 says of `watching` holds of `titled`. With `$5 As Seen #23` on sale `number` is `#23`, with `Lot #5 #23` too, and with each name of line 1 that stays whole it is `null` and the rest is told. A turn after the number alone changes, `hear` is told once. End to end: at the standard show's start its title; within a second of the fake's `remove` of the head `null`, and after its `restore` the title. In that show `number` is what the fake writes after the name, `null` while it writes none; in one of the test's own, whose item stands there with ` #7` as its last word, put there by the show or by the fake, it is `#7`, and the item is without it, also once `sold`. Proved by a test of each. By hand: slice 3 first reads the outline and the map as slice 2 did, and its entry says by what it knows the title. It lands also where the make has no `title`: that one is then `null` on Whatnot's page, the entry says so, and the end-to-end test holds the `null`.
9. It says who bought, and lends its two rules. A turn after a running auction gives way to one sold, `hear` is told `sold`, once, with the buyer's name alone and the item's `number`, `#23` with `$5 As Seen #23` and `null` with each name of line 1 that stays whole; a listener set then is told the same. The buyer is the same with a picture, with letters in its place, and with other words of Whatnot's after the name, and has none of these in it; a name that itself ends in `won!` stays whole; one that would be markup comes as its own characters. With one text beside the picture, as `<name> won!`, and with three, `hear` is told `unread`, sold or selling. While it is sold, `hear` is not called after the picture, Whatnot's words or the number of bids change, and is called once after the buyer or the number alone does. No event of `selling` has the bidder. `priceIn` gives for each price of Behaviour's table its figure, for `$ 17` that, and `null` for the two texts there that give none and for an empty one. `itemIn` parts each name of lines 1 and 8 as they have it, also with white space around and within, and gives an empty item of an empty text. Both answer with nobody reading and with no auction on the page, and set nothing. End to end: at 0:50 of the standard show `buyer` is its top bidder's name to the letter, and in line 8's show `number` is `#7` once sold. Proved by a test of each. By hand: slice 4 first reads the piece for `sold` in `make.json`, since the outline is of a page with none sold, and its entry says by what it knows the name. That the name stands alone in its text on a real show is the owner's try that ends phase 3.

## 5. Decisions

Each was taken by the helper that designed the module or by one that
looked it over, on 2026-12-23, the last six on 2026-12-24, and each
can be undone later. What
Whatnot shows, and when, is not among them: that is the open
questions'.

| Decision | Why | What else was considered |
|---|---|---|
| "Cannot tell" is a state of its own, `unread`, told at once. Taken, for review. | A price or a time that stands still while live misleads the seller, and five seconds, when the line comes, is a third of a short auction. Taken for "nothing on sale" it could let a second auction start (D16, L3). | Telling nothing, as [page-lineup.md](page-lineup.md) does: a list that is a moment old does no such harm. Leaving it to `health`: five seconds late. |
| An end is what the page shows, never what the time or the last price suggests. Taken, for review. | What Whatnot does with a late bid is not known (L5), and a guess of "sold" would reach the log. The reader is right either way. | `sold` when the time is out and a bid was seen: wrong at each bid that adds time. |
| The time and the price are text, as Whatnot writes them, and a figure is the word with a digit, of the time all such words. Taken, for review. | They are there to be shown and written down, and nobody reckons with them. No currency or form of time has to be known, and none turned into a wrong number. The fake writes the time as `30` where Whatnot may write `0:30`: both are read. | Seconds and cents: a form not foreseen is a wrong number or none. The whole text of the spot: `Sold for $17` in a large figure. |
| The shapes are listed, and anything else is not read. Taken, for review. | A new thing in that place, as a flash sale, is then said to be unknown (L1). | `idle` for whatever is not an auction: the silent break. |
| The number watching has a function of its own, and its loss is `null`, with no line. Taken, for review. | It stands in another place, one listener wants it, and nothing acts on it. Were it a place of the part `auction`, its loss would call the auction off and hold "Run next". `status-block` can show that the number is missing. | A field of the auction: every listener called at each viewer who comes. A part of its own in `page-health`: one more line for the seller to read while live, over a number. |
| `unread` waits for the end of the turn's work before it is told. Taken, for review. | Tried: an element made anew in one turn is lost and found within one look, and nobody heard of it. Without the wait each redraw of Whatnot's would tell a loss that was none. | Telling it at the end of the reader's life: `unread` and the state again at each redraw. |
| Its words are watched in `stage`, with the attributes that the finder goes by and no others; the number watching is looked for by a timer. Taken, for review. | Tried on a page of 42,010 elements: 600 changes of the time were 600 readings, in 0.18 s with the turns between them, and a look of `whole` took 0.33 ms. The number's place has nobody to say when it is made anew, and a second late is soon enough. | A look once a second for all: a bid up to a second late. The number by an observer of the whole page. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, for review. | As the readers before it have it: the rules are a tree and a turn, which jsdom gives, and that the shapes are Whatnot's can be held only on the page drawn from the owner's copies. | Unit tests alone: the shapes proved against the tests' own copy of them. The hand-made fake: a guess, on which no reader is built. |
| The title has a function of its own, `titled`, and its loss is `null`, with no line. Taken, for review. | [show-log](show-log.md#3-interface) asks for it so. It hardly ever changes, and a log with no title is still a log. | A field of `watching`: told again at each viewer who comes. A part of `page-health`: a line to read while live, over a name. |
| The item's own number is `null` where the name has none, and holds nothing up. Taken, for review. | `show-log` writes it down and `page-sales` knows a sale by it, and both have a way without. | `unread` without it: "Run next" would halt over a number that it does not need. |
| The number that Whatnot puts after a name is taken off it while the item is on sale and once it is sold, and never else. Taken, for review. | `page-run` and `run-sheet` know a product by the name that the line-up gives: with `#23` in it, no start would be seen to have worked, and no product to have had its turn. | The name as it stands: each of the two takes the number off itself. Taking it off in every state: a product's own `#5` would go too. Should Whatnot once leave its number out, such a product loses its own: rare, and seen at once. |
| `unsold` is told only where the reader saw the auction run with no bidder; else that shape is `idle`. Taken, for review. | By the owner's answer no word tells an unsold item, and two copies show a price with no time, no bidder and nothing under it. By shape alone, a product not yet sold would lose its turn. Both states say that no auction runs, which is all that a start asks. | By how many are left, as the map of the copies has it: the owner does not rely on it either. `unread` for what is not surely an end: "Run next" off with nothing wrong. |
| The slice is built also with no piece for `idle` in the make. Taken, for review. | An auction runs only with a time beside it, by the owner's answer, and in no copy without one is there a sign that one runs; the two of 23 December at 21:04, which nobody has named, are 22 seconds apart. The unsold piece, read afresh, proves the shape. | To wait for a copy saved before a show's first auction: phase 3 would wait. That moment is the owner's try's (line 7). |
| `sold` says who bought and the item's number, in a slice of their own. Taken, for review. | `page-sales` tells an auction's sale as it is made, whatever tab is open, and this place alone shows it then. Nothing in slices 2 and 3 waits for it. | `page-sales` reading the place itself: two finders for one place, to be mended twice (L1). In slice 2: its work is the finder and the states. |
| The buyer is the text before Whatnot's words, and those are not looked at. Taken, for review. | All five copies that show a bidder have the two apart. Should Whatnot put them in one text, the shape is another, and the reader says that it cannot read it. | "won!" cut off the end: Whatnot's word in one language, and a name may end so. |
| `priceIn` and `itemIn` are on the face, as functions of a text. Taken, for review. | An item on sale and its row under "Sold" have to give the same name, number and price, or one sale has two identities. Tried on each text of Behaviour's table and each name of line 1. | The rules written again in `page-sales`: they would part at the first mend. A module for the two: a home for a dozen lines. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D10 and D16 for saying
  what cannot be told, D12 for what a copy keeps, D15 for an item as
  plain text, D3 and D17 for a buyer's name.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3, L5.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a `page-*` module may use, and how it treats text.
- [page-health.md](page-health.md): `need`, `whole`, `health`, the
  life that `each` gets, when it looks, and Presentation's line.
  [lifecycle.md](lifecycle.md): a life, `watch`, `every`, `atEnd`.
  [types.md](types.md): the shape of an event.
- [page-lineup.md](page-lineup.md): the reader to take the pattern
  from: one reading for every listener, and a finder that takes only
  what can be read. [page-video.md](page-video.md): the pattern of an
  end-to-end test with no extension.
- [fake-from-capture.md](fake-from-capture.md): "The outline", which
  each build slice reads first; "The map" for `auction`, `watching`,
  `title` and the pieces.
  [whatnot.ts](../../src/fake-from-capture/whatnot.ts): by what the
  copies' own finder knows each.
- [fake-whatnot.md](fake-whatnot.md): the standard show and when its
  auctions run and end, `remove`, `remake`, `restore` and `rename`, a
  make, `nowhere`.
- [status-block.md](status-block.md), [run-sheet.md](run-sheet.md),
  [page-run.md](page-run.md), [show-log.md](show-log.md): who hears
  it. [page-sales.md](page-sales.md): "A sale", "The identity" and
  Interface, for what it does with `sold` and the two rules.
- [make.json](../../fakes/captured/make.json): the piece for `sold`,
  where the buyer stands.
- [eslint.config.js](../../eslint.config.js): what a `page-*` module
  may name.
- `src/page-auction/index.ts`: the face, once the next slice has
  written it.
- The shelf holds nothing for this module.

## 7. Open questions

### On Whatnot's own screen, is the place where the item on sale stands there all the time, also when nothing is on sale and before you go live? The helper can read it only while it is there. When it is not, the helper's notice reads after five seconds: "Off: the auction. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it."

Decided: All the time, by the owner, 23 December 2026.

- All the time (recommended): between two auctions, and before the
  show, the place is there and shows that nothing is on sale, or how
  the last one ended. The line then shows only when something is
  wrong, and nothing needs to change.
- Only once I am live: from then on it stays, also between two
  auctions. Before that you read the line for a while with nothing
  wrong, and it goes by itself. The helper cannot tell "not there
  yet" from "Whatnot changed its page", so it says the same for both.
- Only while an auction runs: it goes away between two. The helper
  then needs another sign that nothing is on sale, so this part is
  designed anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### While an auction runs, how does that place on Whatnot's screen read, from its first word to its last? The helper gives the item, the time left and the top bid, and your saved copies of Whatnot's page hold no words, so the builders cannot see which is which.

Decided: The item has a number too: "$5 As Seen" in the list reads "$5
  As Seen #23" in the auction. Under it stands the description. To the
  right stand one price, as "$5", and one time, as "00:26", which counts
  down. Before the first bid nothing else stands there, and the price is
  the opening price. From the first bid on, the buyer stands above the
  item, as "<buyer> is winning!", "Bids: 1" stands under the
  description, and the price is the top bid, by the owner, 24 December
  2026.

- The item's name, one price and one time (recommended): the name is
  the same as in your list of products, the price is the top bid, or
  the opening price before the first bid, and the time counts down in
  figures. Other words may stand beside them, but no number of the
  item's own.
- There is more than one price or time, as shipping or the next bid:
  answer with all of it exactly as it reads, and say which is the top
  bid.
- The item has a number too, as `#12`, before its name or by itself,
  or its name is not the same as in the list: answer with one item as
  it reads in both places.
- Something else: answer in your own words.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When an auction ends, what does Whatnot show in that place? The helper says whether the item sold, and for how much, only when Whatnot's page says so there. It never works it out from the clock, since a late bid may add time.

Decided: Only a sale shows in words. When it sells: "<buyer> won!" above
  the item, the item with its number, the price, "Bids: 1", no time, and
  a button "Unpin Product" underneath. When nobody bids: no word says
  that it did not sell. The time and the number after the name go, and
  the name, the description, the price and how many are left, as "642
  Available", stand there, by the owner, 24 December 2026.

- Both ends show for a few seconds (recommended): that it sold and
  for how much, or that nobody bid, and the two look different. It is
  what the builders took for the test page.
- Only a sale shows: when nobody bids, the place goes straight to
  nothing on sale. The helper then says that nothing is on sale, and
  not that the item did not sell.
- Neither shows there: the helper then says only that nothing is on
  sale, and whether an item sold comes from the part that reads your
  sales. This part is designed anew before it is built.
- Something else: answer with the words as they read.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Are two more saved copies of Whatnot's page in the project: one saved right after an item sold, and one right after an auction ended with no bid? The builders know Whatnot's page only from your copies, and a copy shows one moment. Without these two the helper cannot learn what an auction's end looks like. Each is one press of Capture while Whatnot still shows the result.

Decided: Both are in: after a sale, the copies of 23 December 2026 at
  21:01:24 and 21:11:30; after an auction with no bid, that of 24
  December 2026 at 00:43:01. The one of 23 December at 21:04:29 shows no
  number available, so it is not to be relied on for an auction with no
  bid, by the owner, 24 December 2026.

- Both are in (recommended): you answer this once a conversation has
  told you that both files are in the project. The helper then says
  how each auction ended.
- Only the one of a sale is in, and the builders start with it: until
  the other comes, the helper cannot read the page after an auction
  with no bid. It shows no figures then, and if that lasts five
  seconds, the line that the auction is off.
- Neither, start without them: the same then holds after every
  auction, until Whatnot shows that nothing is on sale or the next
  one starts.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-auction, and the look after show-log 1
(2026-12-23).** Written before any copy was in. The rules of reading were
tried outside the repository, in Chromium 159, by a throwaway reader on
the real `page-health` and `lifecycle`, on a made-up page of 42,010
elements: the figures are under Decisions. Not tried: the fake's page, a
make, `remake`, and a time in several words.

**The look after `fake-from-capture` 2 (2026-12-24).** Put right by the
copies and the owner's answers: the table of states, the number, lines 1
to 3, 7 and 8, and three decisions. Tried on the trees of the eleven
copies and the make's pieces: each was told as Behaviour has it.

affects: fake-from-capture, page-run, run-sheet, show-log, status-block, try-run-next

**The look after `page-sales`' look (2026-12-24).** `page-sales` now
tells an auction's sale from `sold`, and asked for its buyer and number
and for the rules of a price and a name: slice 4, line 9 and the last
three decisions. `fake-from-capture` has gained a slice for the piece of
`idle`, so line 7 and a decision allow for it. Tried: the bidder's shape
in the eleven copies, and the two rules on the texts above. Not tried: a
reader with the buyer in it, and Chrome.
