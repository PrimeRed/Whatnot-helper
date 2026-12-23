---
module: fake-whatnot
state: building
approved: 2026-12-22
kind: fake
phase: 1
order: 5
depends: []
files: [fakes/whatnot/**, e2e/fake-whatnot/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/fake-whatnot/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of fake-whatnot", size: S, state: landed}
  - {id: 2, kind: build, title: "a hand-made seller page and its server for tests", size: M, state: landed}
  - {id: 3, kind: build, title: "the show's script: chat, joins and an auction on a clock", size: M, state: landed}
  - {id: 4, kind: build, title: "a saved copy's make drawn, with the show played into it", size: M, state: landed}
  - {id: 5, kind: build, title: "a list of the show's sales, in a sixth part", size: M, state: todo, phase: 3}
  - {id: 6, kind: build, title: "a product's menu and form, which start its auction", size: M, state: todo, phase: 3}
---

# fake-whatnot: a fake Whatnot seller page for tests

## 1. Purpose

A stand-in for Whatnot's live seller page that tests can load, since no builder can sign in to Whatnot (L5). It plays a made-up show on a clock: chat lines, joins, an auction. By itself its live page is made by hand; given a make, it has the structure of a saved copy. Nothing in it is real, or Whatnot's own code.

## 2. Behaviour

A tool for end-to-end tests, never part of the built extension. A
test hands it a browser context of Playwright's, which from then on
finds a made-up Whatnot at `https://www.whatnot.com` and nothing else.

**What it answers.** Every ask of that context passes it: a tab's,
the page's script's and the background part's (tried). The first
line that fits is the answer:

| Asked for | Answer |
|---|---|
| one of the page's own files: its style, its script, a picture | that file |
| `addresses.live`, opened by a tab | the fake's page, with the live screen |
| any other address there, opened by a tab | the same page, with the other screen |
| anything else there | 404 |
| any other host, `whatnot.com` without `www` among them, or plain `http` | refused, and kept for `refused` |

The page itself asks for nothing outside its host. A route that a
test sets after `attach` is asked before the fake. A socket passes no
route, and only `nowhere` stops one (both tried).

**The two screens.** At `addresses.live` the page draws the live
screen, and elsewhere the other, with no part of the show. A link in
its top moves between the two without a reload, and so do Back and
Forward. On the way back the live screen's parts are made anew: other
elements, the same words.

**The live screen** has five parts:

| Part | Holds |
|---|---|
| `head` | the show's title, the seller's name, how many are watching |
| `video` | the picture, in a `video`: upright, 1080 by 1920, or 720 by 1280 where the test asks |
| `chat` | the lines, oldest first, and a box to type in, which does nothing |
| `auction` | what is on sale: the item, the top bid and who made it, the time left. Or how the last one ended. Or that nothing is on sale |
| `lineup` | the products waiting, in order |

Its structure is a guess made by hand (L5), with a role and a label
where one belongs and class names that mean nothing: no page reader
is built on it. It also holds what a saved copy must not keep (D12):
a script in the page and one in a file; addresses, in a link to the
host, in one to another and in a picture; ids; attributes with the id
of a viewer or a product; and, under the parts, what looks like an
email address and like a token, each as words and in an attribute,
which the face gives as `planted`. Every word is put in as text,
never as HTML.

**A show** is data: a title, a seller's name, how many are watching
before anything happens, the line-up, and a list of happenings, each
at a time in milliseconds from the start. Two at one time happen in
the list's order, and those at 0 are on the page as it opens.

| Happening | On the page |
|---|---|
| `say` | a line in the chat: who, and their words. Its `asks` is a note for a test and is not shown: telling a question is `questions`' job |
| `join` | a "joined" line: who, and the word "joined". One more is watching |
| `notice` | a line in the chat that is neither: its words |
| `start` | an auction begins: an item of the line-up, its opening bid in whole dollars, its length in seconds |
| `bid` | the top bid, and who made it |

The time left is in whole seconds, one less at each full second.
When it is out and there was a bid, the item is sold to the top
bidder: the auction part says so, a notice in the chat names the
winner, as `brass_lantern won Fennholt Field 38 for $17`, and the
item leaves the line-up. With no bid it ends unsold and stays, and
the chat says nothing. Five seconds on, the part says that nothing
is on sale. The end comes before whatever else happens at that time:
a bid then finds nothing on sale, the winner's notice stands above
that time's lines, and a start then, or in the five seconds after,
takes the end's place.

`attach` refuses a show that cannot happen, and names the
happening: times out of order, an item that does not wait, a start
while an auction runs, a bid with nothing on sale, and a bid too
low: under the opening bid, or no higher than the bid before. A show
or a make that `attach` refuses leaves the context as it was.

**The standard show**, `standard`, plays where a test gives none.
Every name in it is made up: no real person, shop or brand. No name or
message is part of a word that a saved copy holds, as `hi` of `hidden`.

| At | What |
|---|---|
| 0:00 | three products wait, nothing is on sale, and three lines are in the chat: a message, a join, a notice |
| through its two minutes | at least 20 joins, ten of them at one same time; at least 12 messages from four viewers or more |
| among the messages | three that ask: one ends in a question mark, one has it in mid-line, one has none and begins as a question does by [questions' rule](questions.md#2-behaviour). No other has the mark or so begins. One whose only word is "joined". One that would be markup and a script if it were put in as HTML (D15) |
| 0:20 to 0:50 | the first product is on sale for 30 seconds from $1, gets three bids from two viewers, and sells |
| 1:10 to 1:25 | the second is on sale for 15 seconds, gets no bid, and ends unsold |
| 2:00 | the last happening. Two products wait |

**The clock.** For each tab the fake keeps three things: its show,
its time, which starts at 0, and its changes of structure. The live
screen is made from these alone, and so is the same page whenever
they are the same. Only `to` moves the time, and only forward. It
changes on the page what the show changed, and nothing else: the
lines there stay the same elements, as do the picture and what is
typed in the box, and what another put into the page, as the helper
does, is let be. The page sets no timer and reads no time. While a
tab is on the other screen, or not opened yet, `to` still moves its
time, and the live screen is next drawn as the show then stands.

**Changes of structure** are told to a tab, before it opens or
while it is open, and change the page at once. They stay through a
reload and a move: a part until its `restore`, new names for good.

| Told | The page then |
|---|---|
| `rename` | Every class name and id is another, and what points to an id follows it. Nothing else differs. Each call gives a next set, the same in every run |
| `remove` a part | The part is not in the page, whatever `remake` is told. The show goes on without it |
| `remake` a part of words: `head`, `chat`, `auction` or `lineup` | Its words are there in the same order, in other elements: each a plain `div` or `span` with no role, no label and no attribute but its class, all one level deeper, and no box to type in. What the show adds comes in the same make |
| `restore` a part | It is as the page first made it, with the show where it stands |

**A make** given to `attach` is drawn in the hand-made live screen's
place: data, `fake-from-capture`'s or a test's own, drawn as that
doc says under ["Drawn"](fake-from-capture.md#2-behaviour), in the
hand-made page's wording.

- A word with no spot is not shown, and one that the show lacks
  then, as a bidder before the first bid, is put in empty.
- A kind with no piece is drawn as the hand-made page makes it,
  marked `data-by-hand`: a guess still.
- Elsewhere the fake adds only what a copy never keeps: its script,
  its style, and class names that mean nothing. The copy's made-up
  ids stand until a `rename`. Nothing is planted and no link added:
  only Back and Forward lead to the other screen.
- The picture plays in the first `video` of the `video` part, which
  may be that part itself, or not at all.
- The clock and the changes hold as above. A part is the element at
  its spot, and remade it keeps its texts, the copy's made-up ones
  too, and no word that stood in a label.

`attach` refuses a make that cannot be drawn, and names what is
wrong: a page without `html`, `head` or `body`; no spot for one of the
five parts, for `lines` or for `waiting`; a spot that leads to nothing
of its sort; another spot in the `auction` part, which gives way to
the piece of each state with all inside it.

**The list of sales** is not there yet: slice 5 adds it, for
[page-sales](page-sales.md#3-interface), and all above holds with it.

- It is a sixth part, `sales`, under the line-up and a part of words:
  a row for each sale, empty until the first. A guess too (L5).
- A row holds the buyer, the item, the price as `$17`, the word for
  its kind, an order number where the show has them, and the word for
  how its payment stands, if any. A givvy has no price.
- An auction that ends sold adds its sale by itself, before what else
  happens at that time. Two happenings are new, and change nothing
  but the list:

| Happening | In the list |
|---|---|
| `sale` | a row: who, the item, how, and the price in whole dollars. The item need not wait in the line-up, and may sell again |
| `payment` | the payment of one sale has `failed`, is `waiting`, or is `mended`: which of the show's sales, an auction's among them, counted from 1. `attach` refuses one of a sale not made yet, of a givvy, or that changes nothing, as `mended` where none failed or waited |

- How the list reads is the show's to say, in `listing`. What it
  leaves out is as `page-sales` recommends to the owner: the newest on
  top, no order numbers, and the words `Auction`, `Buy It Now`,
  `Offer`, `Giveaway` and `Payment failed`, with none for a payment
  that waits or is mended. `numbered` numbers the sales from 1001 on.
- The standard show stays as it is, and its one sold auction is a
  row. A second show, `everySale`, has the rest, its names held to
  the same rule:

| At | What |
|---|---|
| 0:00 | two products wait, and nothing is sold |
| 0:10 to 0:20 | an auction gets a bid, and sells |
| 0:25, 0:30, 0:35 | a buy-now, an offer taken, a givvy |
| 0:40 | two buy-nows at one same time, alike in buyer, item and price |
| 0:45 to 0:55 | the payment of the first of those two fails, and is mended |
| 1:00 | the payment of the offer fails, and stays so |
| 1:05 | the last happening: one more buy-now |

- In a make, the place `sales` is part and list in one: the element
  whose children are the rows, after what the make holds there. A
  row's piece is of the kind `won` for an auction's sale, `buy-now`,
  `offer` or `givvy`, and `failed` for any whose payment has failed.
  Its words are `buyer`, `item`, `price`, `kind`, `order` and
  `payment`. With no such place no list is drawn, and a change told
  to the part changes nothing. Until slice 5 is in, `attach` refuses
  a make that has the place.

**Starting an auction** is not there yet: slice 6 adds it, for
[page-run](page-run.md#3-interface), and all above holds with it. The
way is as Whatnot's help pages have it, a guess still (L5):

| Control | It is | A press of it |
|---|---|---|
| `opener` | a button in the row of each product that waits, its word a label | opens the product's menu |
| `line` | one of the menu's three lines, alike but for their words. The other two only close it | closes the menu and opens the form |
| `button` | in the form | starts the auction and closes the form |
| `out` | in the form | closes the form |

- The first three read `Product Actions`, `Start auction` and `Start
  Auction`, or as the show's `form` has them.
- A press is a whole one, a person's or a script's: pointer down and
  up, mouse down and up, and the click, all on the control. A click
  alone does nothing. Escape closes what is open, and a click
  elsewhere the menu alone. Menu and form stand last in `body`, in no
  part. The show leaves them be; a reload or a move closes them.
- The form names the product. Of its fields `bid` and `late` are
  typed, `seconds` is picked from 15, 30, 60 and 120, and `sudden` is a
  switch. It opens with 1, 10, 30 and off, or as the show's `form` has
  it, whose length joins the list. A field takes a value at its
  `input` or `change` event, and never without one.
- The auction begins at the tab's time, after all that the show has up
  to then, with that opening bid and length; `late` and `sudden`
  change nothing in how it runs. From then on what can no longer
  happen in the show, as a start while it runs or a bid too low, is
  left out. A bid that can is made on it, and so it may sell. A
  `payment` is of the sale that it has in the show alone, and is left
  out where that sale was not made.
- A start is refused while an auction runs, where the product waits no
  longer, and where a number is not whole, or `bid` or `seconds` is
  under 1: nothing begins, and the form stays. The hand-made one says
  so.
- `starts` gives each press of `button`, a refused one too, so that a
  second start is seen (L3). They are a fourth thing that the fake
  keeps for a tab, and the live screen is made from them too.
- `starting('hold')`: the form closes, and the auction begins only at
  `starting('begin')`, at the tab's time then. Of several held, each in
  turn begins or is refused by the rule above. `starting('refuse')`:
  each start is refused. `ignore`: the fields it names, and no others,
  put their old value back. `remove` and `restore` take the first
  three controls too. A reload keeps all of these. In a remade line-up
  the opener is an empty element.
- In a make, `opener` is a spot of the piece `product`, and `menu` and
  `form` are kinds, the last with the word `item`. The spot of each
  control and each setting leads to its element, and one more, as
  `opener-word`, to a control's word. A field is an `input`, a
  `select`, which gets the fake's choices, or, for `sudden`, a checkbox
  or an element with `aria-checked`. One of another sort, or with no
  spot, takes nothing: its setting stays as the form opened. A control
  with no spot cannot be pressed. Until slice 6 is in, `attach` refuses
  a make with a spot that leads to a control or a field.

**What it leaves to others.**

- Starting the browser, behind `nowhere`: the test's. Loading the
  extension: `shell`'s.
- What else a seller presses, as posting a line or starting a givvy:
  nothing yet (`docs/QUEUE.md`).

## 3. Interface

Its face is [fakes/whatnot/index.ts](../../fakes/whatnot/index.ts).
An end-to-end test imports it by its path, and nothing in `src/`
may. It gives:

- `attach(context, { show, picture, make })`, the three left out at
  will. Its `Fake` has `tab(page)`, that tab's fake, opened yet or not,
  and `refused()`, each address it refused, in order
  ([attach.ts](../../fakes/whatnot/attach.ts)).
- Of a `Tab`: `now()`, `to(ms)`, `rename()`, `remove(part)`,
  `restore(part)`, and `remake(part)` for all but `video`.
- `standard`, and the types `Show`, `Happening`
  ([show.ts](../../fakes/whatnot/show.ts)), `Part` and `Make`.
- `addresses`, both made up, `live` in the shape that the owner gave;
  `nowhere`, for the browser's `proxy` setting; and `planted`.

Slice 5 adds to it:

```ts
const everySale: Show
type Part = … | 'sales'
type Show = { …; listing?: { newest?: 'top' | 'bottom'; numbered?: boolean; words?: Partial<Record<Row | 'waiting' | 'mended', string>> } }
type Row = 'won' | 'buy-now' | 'offer' | 'givvy' | 'failed'
type Happening = … | { at: number } & (
  | { kind: 'sale'; who: string; item: string; how: 'buy-now' | 'offer'; price: number }
  | { kind: 'sale'; who: string; item: string; how: 'givvy' }
  | { kind: 'payment'; sale: number; now: 'failed' | 'waiting' | 'mended' }
)
```

And slice 6:

```ts
type Control = 'opener' | 'line' | 'button'   // `remove` and `restore` take one too
type Settings = { bid: number; seconds: number; late: number; sudden: boolean }
type Show = { …; form?: { words?: Partial<Record<Control, string>>; filled?: Partial<Settings> } }
type Tab = { …
  starts(): Start[]                           // each press of `button`, in order
  starting(how: 'begin' | 'hold' | 'refuse'): Promise<void>
  ignore(...settings: (keyof Settings)[]): Promise<void>
}
type Start = { item: string; place: number; settings: Settings; began: number | null }
```

- `place` is the product's in the line-up, from 0. `began` is a time
  of the show, and null for a start that is held or was refused.
- `attach` takes any context of Playwright's, the one that holds the
  loaded extension among them, once, before a tab of it opens a
  whatnot.com address.
- `Make` is [fake-from-capture's](fake-from-capture.md#3-interface),
  written again in [make.ts](../../fakes/whatnot/make.ts), as
  neither module imports the other: `page` and `pieces` alone.
- A mistake of the test's throws, and the test fails: a show that
  cannot happen, a make that cannot be drawn, a `to` back in time or
  to no time, a second `attach`.

## 4. Acceptance

Each line is proved by a test of each thing it says, end to end in
`e2e/fake-whatnot/`, in Playwright's own Chromium with no extension
loaded, behind `nowhere`. Lines 1 to 9 are proved, line 9 on makes
that its tests write; line 10 is slice 5's, and line 11 slice 6's.
That the helper's script runs on the fake's page and that its asks
pass the route is proved in `e2e/shell/`; that a script sees 500 lines
that one step added was tried by hand. The tests pass on Chromium 153
and 159 with Playwright 1.63.0. A make of 5,000 elements, with 300
lines, opened in 0.5 s, and a step of a second took 0.03 s.

1. A test can open it at a whatnot.com address without the network. A tab that opens `addresses.live` gets the fake's page there, secure, of `https://www.whatnot.com`, with its style, script and pictures. Each other ask is answered as the table says, and `refused` is empty after the page has opened. A route set after `attach` answers in the fake's place. A second `attach` to the context throws. Without the fake, that tab opens nothing. In `opening.spec.ts`.
2. It has the live screen and another, and moves between them without a reload. `addresses.live` draws the five parts; `addresses.elsewhere`, and any other address at the host, none. The link, Back and Forward each change address and screen while the fake is asked for nothing. The parts drawn on the way back are other elements. A reload draws its address's screen. In `screens.spec.ts`.
3. The live screen is a page worth saving a copy of. Each part holds what its line of the table says, and the chat's box takes typing. The `video` is not paused, has not ended, and its time moves on, in both sizes. Each thing that a saved copy must not keep is there. In `live-screen.spec.ts`.
4. It can be told to change its structure (L1). After `rename`, `remove`, `remake` and `restore` the page is as the table of changes says, and for the rest as it was, each label still finding its control. A second `rename` gives a third set of names, and two runs give the same sets. Each holds when told before the tab opens and while it is open, with no reload, and a reload keeps it. In `changes.spec.ts`.
5. It plays the same show every time, driven by the test's clock alone. After `to`, every happening up to and at that time is on the page, in order, and `now` gives that time. One step to a time and many show the same page, element for element. Through a whole show the page calls for no timer, no frame and no time, counted by the test. A `to` back in time throws and changes nothing. A reload, and a move away and back, show the page as it was; a `to` on the other screen, or before the tab opens, shows when the live screen is next drawn. In `clock.spec.ts`.
6. The standard show has chat lines, "joined" lines, questions and an auction that starts, counts down and sells. The page shows each row of its table, and the line of markup adds no element. In the first auction the time left reads 30 at 0:20, one less at each second, and 1 at 0:49; each bid shows with its bidder; at 0:50 the part and the chat tell the sale, and two products wait; at 0:55 nothing is on sale. The second ends unsold at 1:25, and still waits. Each join is one more watching. `standard` holds every name and word the page shows of it, and each `say` that asks is marked. In `standard-show.spec.ts`; how a message begins, by `questions`' line 1.
7. A test can give a show of its own. The page shows its start and plays its happenings. 500 lines at one same time are all in the chat, in the list's order, after one `to`. `attach` refuses a show in each of the five ways Behaviour lists, a bid at the very time its auction ends among them, and names the happening. A start at that time is taken, and the winner's notice stands above that time's lines. In `own-show.spec.ts`.
8. The show goes on, whatever is done to the structure. In a remade chat, the lines the show adds come in that same make. A part removed while the show went on shows, once restored, where the show stands. A `rename` in mid-show loses no line. Of two tabs of one context, a `to` or a change told to one leaves the other as it was. In `goes-on.spec.ts`.
9. It draws a make, and the show plays into it. With a make that holds a `div` inside a `p` and lacks a kind and a word's spot, the live screen is as "A make" says, element for element, and holds nothing beyond it, at each time of the standard show's table. The picture plays in the part's `video`, and with none there, none plays. Lines 4, 5 and 8 hold on this page too. In `own-make.spec.ts`, which also holds what `attach` refuses.
10. It has a list of the show's sales. Moved through the times of `everySale`, the list shows each row of its table: at 0:45 the word for a failed payment stands in the older of the two rows alike, and at 0:55 in neither. In the standard show it holds the first auction's sale alone, from 0:50. With a `listing` of the test's own the order, the numbers and each word are as it says, those of a payment that waits and one mended among them. Its names pass the standard show's test. A `sale` and a `payment` change nothing outside the list. `attach` refuses each of the three payments that Behaviour lists. Lines 2 to 5 and 8 hold with the sixth part, a sale made while it was out among them. A make with the place `sales` and pieces for some of the rows is drawn as Behaviour says; one without the place, with no list.
11. An auction can be started on the page. By whole presses, a person's and a script's, the second product's form opens, and its settings, all four changed, start its auction at the tab's time: the page shows it, it ends by its length, and `starts` gives that one start. A click alone, a value put in with no event and another line of the menu start nothing. Each way to close closes. Started just before the show's own auction of the same product, it takes the show's bids and sells. Each refusal begins nothing and stands in `starts`. Of two held, one begins. `starting`, `ignore`, and `remove` and `restore` of each control do as Behaviour says, and so does a show's own `form`. A reload keeps `starts` and the auction, and closes the form. Lines 2 to 5 and 8 hold. So does all of this on a make with the three pieces; without `menu` and `form`, both are marked `data-by-hand`; and a field of another sort takes nothing.

## 5. Decisions

Each was taken by a helper and can be undone later. "Kept" is as the
owner answered on that day.

| Decision | Why | What else was considered |
|---|---|---|
| It answers from inside the browser context, by Playwright's routes, and opens no port. Kept, 22 December 2026. | Tried: the page sits at a real whatnot.com address, secure, with no certificate, and an extension's script runs in it. The same routes refuse and record all else. | A server on a local port: a certificate to make. |
| The show has a clock of its own that only `to` moves, and the page sets no timer. Kept, 22 December 2026. | A test never waits, and cannot forget to stop a clock. Playwright's moves none of the helper's timers (tried). | Timers in the page under Playwright's paused clock. |
| The live screen is made from a tab's show, time and changes alone, and a reload keeps all three. Kept, 22 December 2026. | "The same show every time" is then one rule a test can hold. A live show does not start again at a reload. | A show that starts at 0 with each load. |
| A show is data: one standard show, which holds the hard lines, and room for a test's own. A question is marked in the data and not on the page. Kept, 22 December 2026. | A walkthrough looks for the show's words in a saved copy: `standard` holds them all. The hard lines are those that `page-chat`, `questions` and `quiet-chat` are proved on. | A tame show: each walkthrough writes the hard lines again. |
| The hand-made page is a guess and says so. It has roles, labels and class names that mean nothing, and plants each kind of thing a saved copy must drop. Kept, 22 December 2026. | A capture scrubs it, and a page with nothing to scrub proves nothing (D12). Class names that mean nothing keep a reader from leaning on them (L1). | The structure as other tools have it: stale, and one may not be copied (L9). |
| Three changes of structure, each for any part: `rename`, `remove`, `remake`. Kept, 22 December 2026. | L1 both ways: a reader must live through new class names, and say so when its part is gone or made another way. | `remove` alone: it never shows a reader that misreads its lines. |
| The picture is drawn once in the page and plays in a `video` from no file, in both sizes. Kept, 22 December 2026. | Tried on Chromium 153, which CI runs, and 159: it plays with no timer and no frame called for, also when moved, as `page-video` needs. On 153 it is the silent sound that moves the time. | A video file. A picture that moves: a timer in the page. |
| What the builders do not know is kept plain and not guessed at: both addresses are made up, in one place; an auction has a fixed length, and its end shows for five seconds; nothing is there for a seller to press. Kept, 22 December 2026. Its last point is superseded, on 2026-12-23, by the row on starting an auction. | No builder has seen any of them, and a copy drops addresses (D12). Which one is the live page is `shell`'s to say. | Guesses dressed as Whatnot's own, each to undo. |
| Proved end to end alone, and the done-check stays. The face gives `nowhere`. Kept, 22 December 2026. | Unit tests are looked for in `src/` alone. One proxy setting, said once (L5). | Unit tests of the show's data: the runner's settings are a coder's (D19). |
| Given a make, the fake draws it and adds only class names: no link, nothing planted. A kind that the make lacks is drawn as on the hand-made page, marked as a guess. Kept, 23 December 2026. | `fake-from-capture`'s line 1 lets the page hold no more. No copy shows an item just sold, and a show with a sale must play; the mark keeps a reader off the guess (L1). | Nothing drawn there: a poorer show, in silence. |
| Of the standard show's three questions, one alone has no mark. Kept, 23 December 2026. | `questions`' line 1 names one such, whichever rule the owner chooses. | Two without. |
| The page's script is TypeScript, made plain as it is served, by the compiler the project has. Taken, for review, on 2026-12-23. | Lint and the type check hold it. | Plain JavaScript: no check reads it. |
| Where the show stands is worked out beside the test, and the page is told that alone, never the show. Taken, for review, on 2026-12-23. | One function holds the show's rules, for the page and for the refusals of `attach`. | The show played in the page: its rules in two places. |
| The whole page is drawn from a tree held as data, and `to` changes what differs between two. Taken, for review, on 2026-12-23. | One way for the hand-made page, a remade part and a make. A reader sees lines come as on a live page. | Each part made anew at each `to`. |
| A make that cannot be drawn is refused by `attach`, with what is wrong. Taken, for review, on 2026-12-23. | Drawn all the same, it would leave a part of the show out in silence (L1). | Drawn as far as it goes. |
| The list of sales is a sixth part, which a make may lack, built in phase 3 with its reader. Taken, for review, on 2026-12-23. | `page-sales` asks for it. Whether Whatnot has such a list is its question to the owner, and the first copies may show none. | A part that each make must have: one copy without it would stop every test on a make. |
| How the list reads is told by the show, and a show of its own holds every kind of sale. Taken, for review, on 2026-12-23. | Another word, end or number is then a line in a test. A list there only once something sold, or of the latest sales alone, would take one more slice. | The builders' guesses fixed in the page. |
| An auction is started by a product's menu and form, built in phase 3 with `page-run`. Their words, and what the form opens with, are the show's to say. Taken, for review, on 2026-12-23. | `page-run` asks for it, and its questions to the owner are open: another word is then a line in a test. No menu, or no form, would take one more slice. | Built once the owner has answered. |
| A press counts only whole, and a field takes a value only at its event. Taken, for review, on 2026-12-23. | Tried for `page-run`: a common kind of menu stays shut at a click alone. A laxer fake would pass what fails on Whatnot's page. | Any click, any value. |
| After a start by a press, what can no longer happen in the show is left out. Taken, for review, on 2026-12-23. | The show stays data, and its bids can sell what was started. | An error. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  where a fake lives and how a test may run.
- [PLAN.md, Decisions](../PLAN.md#decisions): D7, D12 and D15.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3, L5.
- [eslint.config.js](../../eslint.config.js): what lint holds in
  `fakes/` and `e2e/`. [rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture`, what a copy may not hold.
- [fake-from-capture.md](fake-from-capture.md): the make.
  [page-sales.md](page-sales.md): "A sale" and its open questions, for
  slice 5. [page-run.md](page-run.md): "The way", how it ends,
  Interface and its open questions, for slice 6.
  [shell.md](shell.md): the fake with the helper loaded.
- [attach.ts](../../fakes/whatnot/attach.ts): what is answered, and
  what is kept for a tab. [stand.ts](../../fakes/whatnot/stand.ts):
  the show's rules. [page/](../../fakes/whatnot/page/main.ts): the
  page's files; one put there is served. Of them,
  [parts.ts](../../fakes/whatnot/page/parts.ts) is the hand-made
  structure, [copied.ts](../../fakes/whatnot/page/copied.ts) a
  make's, and [tree.ts](../../fakes/whatnot/page/tree.ts) draws both.

## 7. Open questions

None.

## 8. Built

Slices 1 to 4 landed by 2026-12-23, and what they settled is in the
sections above. Two looks of that day added slices: after
`page-sales` 1 slice 5, and after `page-run` 1 slice 6.
affects: fake-from-capture
