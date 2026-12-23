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
  - {id: 7, kind: build, title: "a chat box that takes a line, and its button", size: M, state: todo, phase: 3}
---

# fake-whatnot: a fake Whatnot seller page for tests

## 1. Purpose

A stand-in for Whatnot's live seller page that tests can load, since no builder can sign in to Whatnot (L5). It plays a made-up show on a clock: chat lines, joins, an auction. By itself its live page is made by hand; given a make, it has the structure of a saved copy. Nothing in it is real, or Whatnot's own code.

## 2. Behaviour

A tool for end-to-end tests, never part of the built extension. A
browser context of Playwright's that a test hands it finds a made-up
Whatnot at `https://www.whatnot.com` from then on, and nothing else.

**What it answers.** Every ask of that context, a tab's, the page's
script's or the background part's (tried), by the first line that fits:

| Asked for | Answer |
|---|---|
| a file of the page's own: style, script, picture | that file |
| `addresses.live`, opened by a tab | the fake's page, with the live screen |
| any other address there, opened by a tab | the same page, with the other screen |
| anything else there | 404 |
| any other host, `whatnot.com` without `www` among them, or plain `http` | refused, and kept for `refused` |

The page asks for nothing outside its host. A route set after `attach`
is asked before the fake. Only `nowhere` stops a socket (both tried).

**The two screens.** At `addresses.live` the page draws the live
screen, and elsewhere the other, with no part of the show. A link in
its top, Back and Forward move between them without a reload. On the
way back the parts are made anew: other elements, the same words.

**The live screen** has five parts:

| Part | Holds |
|---|---|
| `head` | the show's title, the seller's name, how many are watching |
| `video` | the picture, in a `video`: upright, 1080 by 1920, or 720 by 1280 where the test asks |
| `chat` | the lines, oldest first, and a box to type in, which does nothing until slice 7 |
| `auction` | what is on sale: the item, the top bid and who made it, the time left. Or how the last one ended, or that nothing is |
| `lineup` | the products waiting, in order |

Its structure is a guess made by hand (L5), with a role and a label
where one belongs and class names that mean nothing: no page reader is
built on it. It also holds what a saved copy must not keep (D12):
scripts, in the page and in a file; addresses, in links to the host and
to another and in a picture; ids; attributes with a viewer's or a
product's id; and, under the parts, `planted`: what looks like an email
address and like a token, each as words and in an attribute. Every word
is put in as text, never as HTML.

**A show** is data: a title, a seller's name, how many are watching at
first, the line-up, and a list of happenings, each at a time in
milliseconds from the start. Two at one time happen in the list's
order, and those at 0 are on the page as it opens.

| Happening | On the page |
|---|---|
| `say` | a line in the chat: who, and their words. Its `asks` is a note for a test, not shown |
| `join` | a "joined" line: who, and the word "joined". One more is watching |
| `notice` | a line in the chat that is neither: its words |
| `start` | an auction begins: an item of the line-up, its opening bid in whole dollars, its length in seconds |
| `bid` | the top bid, and who made it |

The time left is in whole seconds, one less at each full second. When
it is out and there was a bid, the item is sold to the top bidder: the
auction part says so, a notice in the chat names the winner, as
`brass_lantern won Fennholt Field 38 for $17`, and the item leaves the
line-up. With no bid it ends unsold and stays, and the chat says
nothing. Five seconds on, the part says that nothing is on sale. The
end comes before all else at that time: a bid then finds nothing on
sale, and the winner's notice stands above that time's lines. A start
then, or in those five seconds, takes the end's place.

`attach` refuses a show that cannot happen, naming the happening: times
out of order, an item that does not wait, a start while an auction
runs, a bid with nothing on sale, and a bid too low: under the opening
bid, or no higher than the bid before. A show or a make that `attach`
refuses leaves the context as it was.

**The standard show**, `standard`, plays where a test gives none. Every
name in it is made up: no person, shop or brand. No name or message is
part of a word that a saved copy holds, as `hi` of `hidden`.

| At | What |
|---|---|
| 0:00 | three products wait, nothing is on sale, and three lines are in the chat: a message, a join, a notice |
| through its two minutes | 20 joins or more, ten of them at one time; 12 messages or more, from four viewers or more |
| among the messages | three that ask: one ends in a question mark, one has it in mid-line, one has none and begins as a question does by [questions' rule](questions.md#2-behaviour). No other has the mark or so begins. One whose only word is "joined". One that would be markup and a script if it were put in as HTML (D15) |
| 0:20 to 0:50 | the first product is on sale for 30 seconds from $1, gets three bids from two viewers, and sells |
| 1:10 to 1:25 | the second is on sale for 15 seconds, gets no bid, and ends unsold |
| 2:00 | the last happening. Two products wait |

**The clock.** For each tab the fake keeps three things: its show, its
time, from 0 on, and its changes of structure. The live screen is made
from these alone: where they are the same, so is the page. Only `to`
moves the time, and only forward. It changes on the page what the show
changed, and nothing else: the lines there stay the same elements, as
do the picture and what is typed in the box, and what the helper put
into the page is let be. The page sets no timer and reads no time. On
the other screen, or before the tab opens, `to` still moves its time,
and the live screen is next drawn as the show then stands.

**Changes of structure** are told to a tab, opened yet or not, and
change the page at once. They stay through a reload and a move: a part
until its `restore`, new names for good.

| Told | The page then |
|---|---|
| `rename` | Every class name and id is another, and what points to an id follows it. Nothing else differs. Each call gives a next set, the same in every run |
| `remove` a part | The part is not in the page, whatever `remake` is told. The show goes on without it |
| `remake` a part of words: `head`, `chat`, `auction` or `lineup` | Its words are there in the same order, in plain `div`s and `span`s with no role, label or attribute but a class, all one level deeper, and no box to type in. What the show adds comes in the same make |
| `restore` a part | It is as the page first made it, with the show where it stands |

**A make** given to `attach` is drawn in the hand-made live screen's
place: data, `fake-from-capture`'s or a test's own, drawn as that doc
says under ["Drawn"](fake-from-capture.md#2-behaviour), in the
hand-made page's wording.

- A word with no spot is not shown, and one that the show lacks then,
  as a bidder before the first bid, is put in empty.
- A kind with no piece is the hand-made page's, marked `data-by-hand`.
- Elsewhere the fake adds only what a copy never keeps: its script, its
  style, and class names that mean nothing. The copy's made-up ids
  stand until a `rename`. Nothing is planted, and with no link only
  Back and Forward lead to the other screen.
- The picture plays in the first `video` of the `video` part, which may
  be that part itself, or not at all.
- The clock and the changes hold as above. A part is the element at its
  spot. Remade it keeps its texts, the copy's own too, and no word that
  stood in a label.

`attach` refuses a make that cannot be drawn, naming what is wrong: a
page without `html`, `head` or `body`; no spot for one of the five
parts, for `lines` or for `waiting`; a spot that leads to nothing of
its sort; another spot in the `auction` part, which gives way to the
piece of each state with all inside it. Until slices 5, 6 and 7 are in,
so is a make with `sales`, with a spot that leads to a control or a
field of slice 6's, or with `send`.

**Not there yet** are the next three, of slices 5, 6 and 7. All above
holds with each.

**The list of sales**, slice 5's, for
[page-sales](page-sales.md#3-interface):

- It is a sixth part, `sales`, under the line-up and a part of words: a
  row for each sale, empty until the first: a guess (L5).
- A row holds the buyer, the item, the price as `$17`, but for a givvy,
  the word for its kind, an order number where the show has them, and
  the word for how its payment stands, if any.
- An auction that ends sold adds its sale by itself, before all else at
  that time. Two happenings are new, and change the list alone:

| Happening | In the list |
|---|---|
| `sale` | a row: who, the item, how, and the price in whole dollars. The item need not wait in the line-up, and may sell again |
| `payment` | the payment of one sale has `failed`, is `waiting`, or is `mended`: which of the show's sales, an auction's among them, counted from 1. `attach` refuses one of a sale not made yet, of a givvy, or that changes nothing, as `mended` where none failed or waited |

- The show's `listing` says how the list reads. Else it is as
  `page-sales` recommends to the owner: the newest on top, no order
  numbers, and the words `Auction`, `Buy It Now`, `Offer`, `Giveaway`
  and `Payment failed`, with none for a payment that waits or is
  mended. `numbered` numbers the sales from 1001 on.
- The standard show's one sold auction is a row. A second show,
  `everySale`, has the rest, its names held to the same rule:

| At | What |
|---|---|
| 0:00 | two products wait, and nothing is sold |
| 0:10 to 0:20 | an auction gets a bid, and sells |
| 0:25, 0:30, 0:35 | a buy-now, an offer taken, a givvy |
| 0:40 | two buy-nows at one time, alike in buyer, item and price |
| 0:45 to 0:55 | the payment of the first of the two fails, and is mended |
| 1:00 | the offer's payment fails, and stays so |
| 1:05 | the last happening: one more buy-now |

- In a make, `sales`, the rows' kinds and their words are as
  [fake-from-capture](fake-from-capture.md#2-behaviour) has them, part
  and list in one. The rows come after what the make holds there, and
  one whose payment has failed is `failed`, whatever its kind. With no
  `sales` no list is drawn, and a change told to the part changes
  nothing.

**Starting an auction**, slice 6's, for
[page-run](page-run.md#3-interface). The way is as Whatnot's help pages
have it, a guess still (L5):

| Control | It is | A press of it |
|---|---|---|
| `opener` | a button in the row of each product that waits, its word a label | opens the product's menu |
| `line` | one of the menu's three lines, alike but for their words. The others only close it | closes the menu and opens the form |
| `button` | in the form | starts the auction and closes the form |
| `out` | in the form | closes the form |

- The first three read `Product Actions`, `Start auction` and `Start
  Auction`, or as the show's `form` has them.
- A press is a whole one, a person's or a script's: pointer down and
  up, mouse down and up, and the click, all on the control. A click
  alone does nothing. Escape closes what is open, a click elsewhere the
  menu alone, and a reload or a move both. They stand last in `body`,
  in no part, and the show lets them be.
- The form names the product. Of its fields `bid` and `late` are typed,
  `seconds` is picked from 15, 30, 60 and 120, and `sudden` is a
  switch. It opens with 1, 10, 30 and off, or as the show's `form` has
  it, whose length joins the list. A field takes a value at its `input`
  or `change` event, and never without one.
- The auction begins at the tab's time, after all that the show has up
  to then, with that opening bid and length; `late` and `sudden` change
  nothing in how it runs. From then on what can no longer happen in the
  show, as a start while it runs or a bid too low, is left out, and so
  is a `payment` whose sale, counted in the show alone, was not made. A
  bid that can happen is made on it: it may sell.
- A start is refused while an auction runs, where the product waits no
  longer, and where a number is not whole, or `bid` or `seconds` is
  under 1: nothing begins, and the form stays; the hand-made says so.
- `starts` gives each press of `button`, a refused one too, so that a
  second start is seen (L3): a fourth thing kept for a tab, which
  shapes the live screen too.
- `starting('hold')`: the form closes, and the auction begins only at
  `starting('begin')`, at the tab's time then; of several, each in turn
  begins or is refused as above. `starting('refuse')`: each start is
  refused. `ignore`: the fields it names, and no others, put their old
  value back. `remove` and `restore` take the first three controls too.
  A reload keeps all of these. In a remade line-up the opener is an
  empty element.
- In a make, `menu`, `form` and each spot are as
  [fake-from-capture](fake-from-capture.md#2-behaviour) has them. A
  field is an `input`, a `select`, which gets the fake's choices, or,
  for `sudden`, a checkbox or an element with `aria-checked`. One of
  another sort, or with no spot, takes nothing: its setting stays as
  the form opened. A control with no spot cannot be pressed.

**Posting a line**, slice 7's, for
[page-post](page-post.md#3-interface):

- The chat's box takes words at its `input` event alone. Beside it is
  the control `send`, a button, switched off while the box is blank. A
  whole press empties the box and puts the words in the chat, to the
  letter and as text: a `say` of the seller's, at the tab's time, after
  all that the show has up to then. Enter posts nothing. A reload or a
  move empties the box.
- `send` reads `Send`, or as the show's `form` has it; `remove` and
  `restore` take it. In a remade chat its word is in a plain element.
- `posts` gives each press with words in the box, a refused one too: a
  fifth such thing.
- `posting('hold')`: the box empties, and the line comes only at
  `posting('land')`, at the tab's time then, several in turn.
  `posting('refuse')`: no line comes, and the words stay in the box.
  `ignore('box')`: the box puts its old words back. A reload keeps all
  of these.
- In a make, `send` is a spot of the page, and `send-word` its word's.
  With no `send`, Enter in the box, a person's or a script's, posts.
  `box` leads to a field, or to an editable element, which takes its
  text at `input` too and nothing from a script's `paste`; one of
  another sort takes nothing. It opens empty: a field's `value`
  attribute stands and its value is none, and an editable one keeps its
  elements and no text. A `disabled` or `aria-disabled` of the button
  is off while the box holds words; where the copy has neither, none is
  added.

**What it leaves to others.**

- Starting the browser: the test's. The extension: `shell`'s.
- Another control, as one for a givvy: nothing yet (`docs/QUEUE.md`).

## 3. Interface

Its face is [fakes/whatnot/index.ts](../../fakes/whatnot/index.ts). An
end-to-end test imports it by its path; nothing in `src/` may:

- `attach(context, { show, picture, make })`, the three left out at
  will, gives a `Fake`, whose `tab(page)` is that tab's, opened yet or
  not, and whose `refused()` lists what it refused. A `Tab` is in
  [attach.ts](../../fakes/whatnot/attach.ts).
- `standard`; `addresses`, both made up, `live` in the shape that the
  owner gave; `nowhere`, for the browser's `proxy` setting; `planted`;
  and the types, `Show` in [show.ts](../../fakes/whatnot/show.ts).

To come, by slice:

```ts
const everySale: Show // 5
type Part = … | 'sales' // 5
type Show = { …
  listing?: { newest?: 'top' | 'bottom'; numbered?: boolean; words?: Partial<Record<Row | 'waiting' | 'mended', string>> } // 5
  form?: { words?: Partial<Record<Control, string>>; filled?: Partial<Settings> } // 6
}
type Row = 'won' | 'buy-now' | 'offer' | 'givvy' | 'failed'
type Happening = … | { at: number } & ( // 5
  | { kind: 'sale'; who: string; item: string; how: 'buy-now' | 'offer'; price: number }
  | { kind: 'sale'; who: string; item: string; how: 'givvy' }
  | { kind: 'payment'; sale: number; now: 'failed' | 'waiting' | 'mended' }
)
type Control = 'opener' | 'line' | 'button' // 6, and 7 adds 'send'
type Settings = { bid: number; seconds: number; late: number; sudden: boolean }
type Tab = { …
  starts(): Start[] // 6, in order
  starting(how: 'begin' | 'hold' | 'refuse'): Promise<void>
  ignore(...names: (keyof Settings)[]): Promise<void> // 7 adds 'box'
  posts(): Post[] // 7
  posting(how: 'land' | 'hold' | 'refuse'): Promise<void>
}
type Start = { item: string; place: number; settings: Settings; began: number | null }
type Post = { words: string; came: number | null }
```

- `place` is the product's in the line-up, from 0. `began` and `came`
  are times of the show, null for what is held or was refused.
- `attach` takes any context, one with the extension loaded too, once,
  before a tab of it opens a whatnot.com address.

- `Make` is [fake-from-capture's](fake-from-capture.md#3-interface),
  written again in [make.ts](../../fakes/whatnot/make.ts), as neither
  module imports the other: `page` and `pieces` alone.
- A mistake of the test's throws, as a `to` back or to no time does.

## 4. Acceptance

Each line is proved by a test of each thing it says, end to end in
`e2e/fake-whatnot/`, in Playwright's own Chromium with no extension,
behind `nowhere`. Lines 1 to 9 are proved, line 9 on makes that its
tests write, each in its own file: `opening`, `screens`, `live-screen`,
`changes`, `clock`, `standard-show`, `own-show`, `goes-on` and
`own-make`. Lines 10, 11 and 12 are those of slices 5, 6 and 7. That
the helper's script runs on the page, its asks through the route, is
proved in `e2e/shell/`; that a script sees 500 lines that one step
added was tried by hand.

1. A test can open it at a whatnot.com address without the network. A tab at `addresses.live` gets the fake's page, secure, of `https://www.whatnot.com`, with its style, script and pictures. Each other ask is answered as the table says, and `refused` is empty after the page has opened. A route set after `attach` answers in the fake's place. A second `attach` throws. Without the fake, that tab opens nothing.
2. It has the live screen and another, and moves between them without a reload. `addresses.live` draws the five parts; any other address at the host, none. The link, Back and Forward each change address and screen with the fake asked for nothing, and the parts on the way back are other elements. A reload draws its address's screen.
3. The live screen is a page worth saving a copy of. Each part holds what its line of the table says, and the chat's box takes typing. The `video` is not paused, has not ended, and its time moves on, in both sizes. Each thing that a saved copy must not keep is there.
4. It can be told to change its structure (L1). After `rename`, `remove`, `remake` and `restore` the page is as the table of changes says, else as it was, and each label finds its control. A second `rename` gives a third set, and two runs the same sets. Each holds when told before the tab opens and, with no reload, while it is open; a reload keeps it.
5. It plays the same show every time, driven by the test's clock alone. After `to`, every happening up to and at that time is on the page, in order, and `now` gives that time. One step to a time and many show the same page, element for element. Through a whole show the page calls for no timer, frame or time, counted by the test. A `to` back throws and changes nothing. A reload, and a move away and back, show the page as it was; a `to` on the other screen, or before the tab opens, shows when the live screen is next drawn.
6. The standard show has chat lines, "joined" lines, questions and an auction that starts, counts down and sells. The page shows each row of its table, and the line of markup adds no element. In the first auction the time left reads 30 at 0:20, one less at each second, and 1 at 0:49; each bid shows with its bidder; at 0:50 the part and the chat tell the sale, and two products wait; at 0:55 nothing is on sale. The second ends unsold at 1:25, and waits. Each join is one more watching. `standard` holds every name and word the page shows of it, and each `say` that asks is marked.  How a message begins: `questions`' line 1.
7. A test can give a show of its own. The page shows its start and plays its happenings. 500 lines at one time are all in the chat, in the list's order, after one `to`. `attach` refuses a show in each of Behaviour's five ways, a bid at the very time its auction ends among them, and names the happening. A start at that time is taken, and the winner's notice stands above that time's lines.
8. The show goes on, whatever is done to the structure. Lines added to a remade chat come in that same make. A part removed while the show went on shows, once restored, where the show stands. A `rename` in mid-show loses no line. Of two tabs of one context, a `to` or a change told to one leaves the other as it was.
9. It draws a make, and the show plays into it. With a make that holds a `div` inside a `p` and lacks a kind and a word's spot, the live screen is as "A make" says, element for element and no more, at each time of the standard show's table. The picture plays in the part's `video`, and with none there, none plays. Lines 4, 5 and 8 hold on this page too.  `attach` refuses a make that cannot be drawn.
10. It has a list of the show's sales. Moved through the times of `everySale`, the list shows each row of its table: at 0:45 the word for a failed payment stands in the older of the two rows alike, and at 0:55 in neither. In the standard show it holds the first auction's sale alone, from 0:50. A `listing` of the test's own sets the order, the numbers and each word, those of a payment that waits and one mended too. `everySale`'s names pass the standard show's test. A `sale` and a `payment` change nothing outside the list. `attach` refuses Behaviour's three payments. Lines 2 to 5 and 8 hold with the sixth part, a sale made while it was out among them. A make with the place `sales` and pieces for some of the rows is drawn as Behaviour says; one without the place, with no list.
11. An auction can be started on the page. By whole presses, a person's and a script's, the second product's form opens, and its settings, all four changed, start its auction at the tab's time: the page shows it, it ends by its length, and `starts` gives that one start. A click alone, a value put in with no event and another line of the menu start nothing. Each way to close closes. Started just before the show's own auction of that product, it takes the show's bids and sells. Each refusal begins nothing and stands in `starts`. Of two held, one begins. `starting`, `ignore`, `remove` and `restore` of each control and a show's own `form` do as Behaviour says. A reload keeps `starts` and the auction, and closes the form. Lines 2 to 5 and 8 hold. So does all of this on a make with the three pieces; without `menu` and `form`, both are marked `data-by-hand`; and a field of another sort takes nothing.
12. A line can be posted on the page. Words put in the box, by a person's typing and by a script, then a whole press of the button, stand in the chat once, as the seller's, below what the show had up to then and above what comes later; the box is empty, and `posts` gives that one line. One of markup adds no element, and two in a row stand in order. A click alone, words with no event, a script's `paste`, a blank box, and Enter where there is a button post nothing. `posting`, `ignore('box')`, `remove` and `restore` of the button, and a show's own word do as Behaviour says. A reload keeps `posts` and the lines, and empties the box. Lines 2 to 5 and 8 hold. So does all of this on a make with a field and on one with an editable element, each with made-up words in it and its button switched off; with no `send`, Enter posts; a box of another sort takes nothing.

## 5. Decisions

Each was taken by a helper and can be undone later. "Kept" is as the
owner answered on that day, and a row without a mark was kept on 22
December 2026. "For review" is of 2026-12-23.

| Decision | Why | What else was considered |
|---|---|---|
| It answers from inside the browser context, by Playwright's routes, and opens no port. | Tried: the page sits at a real whatnot.com address, secure, and an extension's script runs in it. | A local server: a certificate to make. |
| The show has a clock of its own that only `to` moves, and the page sets no timer. | A test never waits. Playwright's clock moves none of the helper's timers (tried). | Timers in the page. |
| The live screen is made from a tab's show, time and changes alone, and a reload keeps all three. | "The same show every time" is one rule a test can hold. A live show does not start again at a reload. | A start at 0 with each load. |
| A show is data: one standard show, which holds the hard lines, and room for a test's own. A question is marked in the data and not on the page. | A walkthrough looks for the show's words, all in `standard`, in a saved copy. Readers are proved on the hard lines. | A tame show. |
| The hand-made page is a guess and says so. It has roles, labels and class names that mean nothing, and plants each kind of thing a saved copy must drop. | A page with nothing to scrub proves nothing of a capture (D12). No reader can lean on such class names (L1). | The structure as other tools have it: stale, or not to be copied (L9). |
| Three changes of structure, each for any part: `rename`, `remove`, `remake`. | A reader must live through new class names, and say so when its part is gone or made another way (L1). | `remove` alone: no reader is seen to misread. |
| The picture is drawn once and plays in a `video` from no file, in both sizes. | Tried on Chromium 153, which CI runs, and 159: it plays with no timer or frame, also when moved, as `page-video` needs. On 153 its silent sound moves the time. | A video file. A moving picture. |
| What the builders do not know is kept plain: both addresses are made up, in one place; an auction has a fixed length, and its end shows for five seconds; nothing is there for a seller to press. Its last point is superseded, on 2026-12-23, by the rows on starting an auction and on a line. | No builder has seen them, and a copy drops addresses (D12).   | Guesses, each to undo. |
| Proved end to end alone. The face gives `nowhere`. | Unit tests are looked for in `src/` alone. One proxy setting, said once (L5). | Unit tests: the runner is a coder's to set (D19). |
| Given a make, the fake draws it and adds only class names: no link, nothing planted. A kind that the make lacks is drawn as on the hand-made page, marked as a guess. Kept, 23 December 2026. | `fake-from-capture`'s line 1. No copy shows an item just sold, and the show must play; the mark keeps a reader off the guess (L1). | Nothing drawn there. |
| Of the standard show's three questions, one alone has no mark. Kept, 23 December 2026. | `questions`' line 1 names one such, whichever rule the owner chooses. | Two without. |
| The page's script is TypeScript, made plain as it is served, by the compiler the project has. Taken, for review. | Lint and the type check hold it. | JavaScript. |
| Where the show stands is worked out beside the test, and the page is told that alone. Taken, for review. | One function holds the show's rules, for the page and for `attach`. | The show played in the page. |
| The whole page is drawn from a tree held as data, and `to` changes what differs between two. Taken, for review. | One way for hand-made page, remade part and make. Lines come as on a live page. | Each part made anew at each `to`. |
| A make that cannot be drawn is refused by `attach`, with what is wrong. Taken, for review. | It would leave a part of the show out in silence (L1). | Drawn as far as it goes. |
| The list of sales is a sixth part, which a make may lack. Taken, for review. | `page-sales` asks for it, and the owner whether Whatnot has one: a copy may show none. | A part each make must have: a copy without it would stop every test on a make. |
| How the list reads is told by the show, and a show of its own holds every kind of sale. Taken, for review. | Another word, end or number is a line in a test. A list only from the first sale on, or of the latest, takes one more slice. | The builders' guesses, fixed. |
| An auction is started by a product's menu and form. Their words, and what the form opens with, are the show's to say. Taken, for review. | Its questions to the owner are open. No menu, or no form, takes one more slice. | Waiting for the answers. |
| A press counts only whole, and a field takes a value only at its event. Taken, for review. | Tried for `page-run`: a common kind of menu stays shut at a click alone. A laxer fake passes what fails on Whatnot's. | Any click, any value. |
| After a start by a press, what can no longer happen in the show is left out. Taken, for review. | The show stays data, and its bids can sell what was started. | An error. |
| A line is posted by a button, and by Enter only where a make has none. Taken, for review. | `page-post` presses Enter only then. A fake that took both would hide a button not found. | Enter always. |
| A make's box opens empty, and an editable one takes no script's `paste`. Taken, for review. | A copy's made-up words would end each line as `filled`. A box that takes a `paste` is held by `page-post`'s unit tests alone. | A box for each way. |

## 6. Map

- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  where a fake lives and how a test may run.
- [PLAN.md, Decisions](../PLAN.md#decisions): D7, D12 and D15.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3, L5.
- [eslint.config.js](../../eslint.config.js): what lint holds in
  `fakes/` and `e2e/`. [rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture`, what a copy may not hold.
- [fake-from-capture.md](fake-from-capture.md): the make.
  [shell.md](shell.md): the fake with the helper loaded.
- For slices 5, 6 and 7, with the open questions of each:
  [page-sales.md](page-sales.md), "A sale";
  [page-run.md](page-run.md) and [page-post.md](page-post.md), "The
  way", how it ends, Interface.
- [attach.ts](../../fakes/whatnot/attach.ts): the answers, and what is
  kept for a tab. [stand.ts](../../fakes/whatnot/stand.ts): the show's
  rules. [page/](../../fakes/whatnot/page/main.ts): the page's files;
  one put there is served.

## 7. Open questions

None.

## 8. Built

Slices 1 to 4 landed by 2026-12-23, and what they settled is in the
sections above. Three looks of that day added slices 5, 6 and 7, after
the designs of `page-sales`, `page-run` and `page-post`.
affects: fake-from-capture
