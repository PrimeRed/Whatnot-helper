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

A stand-in for Whatnot's live seller page that tests can load, since no builder can sign in to Whatnot (L5). It plays a made-up show on a clock. By itself its live page is made by hand; given a make, it has the structure of a saved copy. Nothing in it is real, or Whatnot's own code.

## 2. Behaviour

A tool for end-to-end tests, never part of the built extension. A
browser context of Playwright's that a test hands it finds a made-up
Whatnot at `https://www.whatnot.com` from then on, and nothing else.

**What it answers.** Every ask of that context, the background part's
too (tried), by the first line that fits:

| Asked for | Answer |
|---|---|
| a file of the page's own: style, script, picture | that file |
| `addresses.live`, opened by a tab | the fake's page, with the live screen |
| any other address there, opened by a tab | the same page, with the other screen |
| anything else there | 404 |
| any other host, `whatnot.com` without `www` among them, or plain `http` | refused, and kept for `refused` |

The page asks for nothing outside its host. A route set after `attach`
comes before the fake. Only `nowhere` stops a socket (both tried).

**The two screens.** At `addresses.live` the page draws the live
screen, and elsewhere the other, with no part of the show. A link in
its top, Back and Forward move between them without a reload. On the
way back the parts are other elements, with the same words.

**The live screen** has five parts:

| Part | Holds |
|---|---|
| `head` | the show's title, the seller's name, how many are watching |
| `video` | the picture, in a `video`: upright, 1080 by 1920, or 720 by 1280 where the test asks |
| `chat` | the lines, oldest first, and a box to type in, which does nothing until slice 7 |
| `auction` | what is on sale: the item, the top bid and who made it, the time left. Or how the last one ended, or that nothing is |
| `lineup` | the products waiting, in order |

Its structure is a guess (L5), with a role and a label where one belongs
and class names that mean nothing: no page reader is built on it. It
also holds what a saved copy must not keep (D12):
scripts, in the page and in a file; addresses, in links to the host and
to another and in a picture; ids; attributes with a viewer's or a
product's id; and `planted`, under the parts: what looks like an email
address and like a token, each as words and in an attribute. Every word
is put in as text, never as HTML.

**A show** is data: a title, a seller's name, how many are watching at
first, the line-up, and a list of happenings, each at a time in
milliseconds from the start. Two at one time happen in the list's
order, and those at 0 are there as the page opens.

| Happening | On the page |
|---|---|
| `say` | a line in the chat: who, and their words. Its `asks` is a note for a test, not shown |
| `join` | a "joined" line: who, and the word "joined". One more is watching |
| `notice` | a line in the chat that is neither: its words |
| `start` | an auction begins: an item of the line-up, its opening bid in whole dollars, its seconds |
| `bid` | the top bid, and who made it |

The time left is in whole seconds, one less at each full second. When
it is out and there was a bid, the item is sold to the top bidder: the
auction part says so, a notice in the chat names the winner, as
`brass_lantern won Fennholt Field 38 for $17`, and the item leaves the
line-up. With no bid it ends unsold and stays, with no word in the chat.
Five seconds on, the part says that nothing is on sale. The end comes
before all else at that time: a bid then finds nothing on sale, and the
winner's notice stands above that time's lines. A start then, or in
those five seconds, takes the end's place.

`attach` refuses a show that cannot happen, naming the happening: times
out of order, an item that does not wait, a start while an auction
runs, a bid with nothing on sale, and a bid too low: under the opening
bid, or no higher than the last. A refused show or make leaves the
context as it was.

**The standard show**, `standard`, plays where a test gives none. Every
name in it is made up: no person, shop or brand. No name or message is
part of a word that a saved copy holds, as `hi` of `hidden`.

| At | What |
|---|---|
| 0:00 | three products wait, nothing is on sale, and three lines are in the chat: a message, a join, a notice |
| through its two minutes | 20 joins or more, ten at one time; 12 messages or more, from four viewers or more |
| among the messages | three that ask: one ends in a question mark, one has it in mid-line, one has none and begins as a question does by [questions' rule](questions.md#2-behaviour). No other has the mark or so begins. One whose only word is "joined". One that would be markup and a script, put in as HTML (D15) |
| 0:20 to 0:50 | the first product is on sale for 30 seconds from $1, gets three bids from two viewers, and sells |
| 1:10 to 1:25 | the second is on sale for 15 seconds, gets no bid, and ends unsold |
| 2:00 | the last happening. Two products wait |

**The clock.** For each tab the fake keeps three things: its show, its
time, from 0 on, and its changes of structure. The live screen is made
from these alone: where they are the same, so is the page. Only `to`
moves the time, and only forward. It changes on the page what the show
changed, and nothing else: the lines there stay the same elements, as
do the picture and what is typed in the box, and what the helper put
into the page is let be. The page sets no timer and reads no time. `to`
moves the time on the other screen too, and before the tab opens: the
live screen is next drawn as the show then stands.

**Changes of structure** are told to a tab, opened yet or not, and
change the page at once. Each stays through a reload and a move: a part's
until its `restore`, new names for good.

| Told | The page then |
|---|---|
| `rename` | Every class name and id is another, and what points to an id follows it. Nothing else differs. Each call gives a next set, the same in every run |
| `remove` a part | The part is not in the page, whatever `remake` is told. The show goes on without it |
| `remake` a part of words: `head`, `chat`, `auction` or `lineup` | Its words are there in the same order, in plain `div`s and `span`s with no role, label or attribute but a class, one level deeper, and no box. What the show adds comes in the same make |
| `restore` a part | It is as the page first made it, with the show where it stands |

**A make** given to `attach` is drawn in the hand-made live screen's
place: data, `fake-from-capture`'s or a test's own, drawn as [that
doc](fake-from-capture.md#2-behaviour) says, in the hand-made page's
wording.

- A word with no spot is not shown, and one that the show lacks then,
  as a bidder before the first bid, is put in empty.
- A kind with no piece is the hand-made page's, marked `data-by-hand`.
- Elsewhere the fake adds only its script, its style, and class names
  that mean nothing, as a copy keeps none. The copy's made-up ids stand
  until a `rename`. Nothing is planted, and with no link only Back and
  Forward lead to the other screen.
- The picture plays in the first `video` of the `video` part, which may
  be that part itself, or not at all.
- The clock and the changes hold as above. A part is the element at its
  spot. Remade it keeps its texts, the copy's own too, and no label's.

`attach` refuses a make that cannot be drawn, naming what is wrong: a
page without `html`, `head` or `body`; no spot for one of the five
parts, for `lines` or for `waiting`; a spot that leads to nothing of
its sort; another spot in the `auction` part, which gives way to the
piece of each state with all inside it. Until slices 5, 6 and 7 are in,
so is a make with a spot of theirs that leads to an element.

**Not there yet** are the next three. All above holds with each.

**The list of sales**, slice 5's, for
[page-sales](page-sales.md#3-interface), as the owner's answers and
copies have it:

- `head` has a row of seven tabs. The second, "Auction", is open at
  first. With the fifth, "Sold", open, a sixth part, `sales`, stands in
  the place of `lineup`, which is then not there.
- `open` opens either; a press on a tab does nothing. The tabs' marks and
  what stands under them change in one turn. It is kept as a change of
  structure is; one told to the part out of sight shows once it is open.
- `sales` is a part of words: a row for each sale, the newest on top. It
  holds the item, `Buyer:` with the name in a button, and the price as
  `Sold for $17`, empty for a givvy. No word tells its kind.
- An auction that sells adds its sale, before all else at that time. Two
  happenings are new, and change the list alone:

| Happening | In the list |
|---|---|
| `sale` | a row: who, the item, how, and the price in whole dollars. The item need not be in the line-up |
| `payment` | the payment of one sale has `failed` or is `mended`: which sale, an auction's among them, counted from 1. `attach` refuses one of a sale not made yet, of a givvy, or that changes nothing |

- While a payment has failed, its row ends in `Payment failed`: a guess,
  as the owner has not said yet (L5).
- **In a show that is `numbered`** an auction's item has a number after
  its name, as `Fennholt Field 38 #1`, in the auction's place while on
  sale and once sold, and in its row, but nowhere else. Auctions are
  counted from 1 as they begin.
- The standard show has one sale. A second, `everySale`, numbered and
  held to the same rule for names, has the rest. Two products wait at
  first. From 0:10 to 0:20 an auction gets a bid, and sells. At 0:25,
  0:30 and 0:35 come a buy-now, an offer taken and a givvy, and at 0:40
  two buy-nows, alike in all. The payment of the first of them fails at
  0:45, and is mended at 0:55; the offer's fails at 1:00 for good. Last,
  at 1:05, comes a buy-now.
- In a make, the page's spot `tabs` is the element whose children are the
  tabs. With "Sold" open the second and the fifth are drawn as each other
  were, with their own words. With under five `attach` refuses the make;
  without the spot, `open` throws.
- The piece `sales`, which must have the spot `rows`, comes in the place
  of `lineup`. The piece `sale` is a row, with `item`, `buyer` and
  `price`; `Payment failed` is put last in it, marked as by hand.

**Starting an auction**, slice 6's, for
[page-run](page-run.md#3-interface), in the owner's words and the shapes
of their copies:

| Control | It is | A press of it |
|---|---|---|
| `opener` | a button in each waiting product's row, its label `Product Actions` | opens the product's menu |
| `line` | `Start Auction`, one of the menu's five lines, alike but for their words. The others only close it | opens the form in its place |
| `button` | `Start Auction`, at the form's foot | starts the auction and closes the form |
| `out` | the cross in the head of the menu, and of the form; `Cancel`, beside `button`, too | closes it |

- Menu and form are a panel each, with a title, over the picture, in no
  part, and no dialog. An opener's press puts its menu in place of what
  is open. A reload or a move closes them; the show, `open`, Escape
  and a press elsewhere do not.
- A press is a whole one, a person's or a script's: pointer and mouse
  down and up, and the click, all on the control. A click alone is none.
- The form names no product. Its fields, from the top:

| Field | Reads | Is |
|---|---|---|
| `sudden` | `Sudden Death` | a switch, by its `aria-checked`; a press turns it |
| `bid` | `Starting Price` | a box for a number, which takes it at its `input` or `change` event alone |
| `seconds` | `Time` | a button that reads the length too, as `1 min 30 sec`. A press puts under it, while the form stands, a button for each of [the owner's 18 lengths](page-run.md#7-open-questions), which picks it |
| `late` | `Counter-Bid Time` | five buttons, for 2, 3, 5, 7 and `10 sec`. The one picked shows by its colours alone, and the others are alike |

- It opens with off, 1, 30 and 10, or as the show's `form` has it, where
  `attach` refuses a length or a time that has no button.
- The auction begins at the tab's time, after all that the show has up
  to then, with that opening bid and length; the two others change
  nothing in it. What can then no longer happen in the show, as a start
  while it runs or a bid too low, is left out, and so is a `payment`
  whose sale, counted in the show alone, was not made. A bid that can is
  made on it: it may sell.
- A start is refused while an auction runs, where the product waits no
  more, and where the bid is no whole number from 1 on: nothing begins,
  and the form stays.
- `starts`, kept for a tab, gives each press of `button`, a refused one
  too: a second start is seen (L3).
- `starting('hold')`: the form closes, and the auction begins only at
  `starting('begin')`, at the tab's time then; of several, each in turn
  begins or is refused as above. `starting('refuse')`: each start is
  refused. `ignore`: the fields it names, and no others, go on showing
  their old value. `remove` and `restore` take the first three controls.
  A reload keeps these. In a remade line-up the opener is empty.
- In a make, `opener` is a spot of the piece `product`; `line` and `out`
  of `menu`; `button`, `out` and the four fields of `form`. Each may have
  its word's, as `line-word`; `length` is the text in which `seconds`
  reads. Menu and form come last in `panel`, a spot of the page, or else
  in `body`.
- There `bid` is an `input`; `seconds` a button with a `length`; `late`
  has five buttons for children, a text in each; `sudden` is a checkbox
  or has `aria-checked`. One of another sort, or with no spot, takes
  nothing. The lengths, which no copy shows, come right after `seconds`,
  marked as by hand.

**Posting a line**, slice 7's, for
[page-post](page-post.md#3-interface). The owner uses Enter alone:
`page-post`'s look says if the button stays.

- The chat's box takes words at its `input` event alone. Beside it is
  the control `send`, a button that reads `Send`, switched off while the
  box is blank. A whole press empties the box and puts the words in the
  chat, to the letter and as text: a `say` of the seller's, at the tab's
  time, after all that the show has up to then. Enter posts nothing. A
  reload or a move empties the box.
- `remove` and `restore` take `send`. A remade chat has its word alone.
- `posts` gives each press with words in the box, a refused one too, and
  is kept as `starts` is.
- `posting('hold')`: the box empties, and the line comes only at
  `posting('land')`, at the tab's time then, several in turn.
  `posting('refuse')`: no line comes, and the words stay in the box.
  `ignore('box')`: the box puts its old words back. A reload keeps these.
- In a make, `send` and `send-word` are spots of the page. With no
  `send`, Enter in the box, a person's or a script's, posts. `box` is a
  field, or an editable element, which takes its text at `input` too and
  nothing from a script's `paste`; one of another sort takes nothing. It
  opens empty: a field's `value` attribute stands and its value is none,
  and an editable one keeps its elements and no text. A `disabled` or
  `aria-disabled` of the copy's button is off while the box holds words.

**What it leaves to others.**

- Starting the browser: the test's. The extension: `shell`'s.
- A control for a givvy: nothing yet (`docs/QUEUE.md`).

## 3. Interface

Its face is [index.ts](../../fakes/whatnot/index.ts). An end-to-end
test imports it by its path; nothing in `src/` may:

- `attach(context, { show, picture, make })`, the three left out at
  will, gives a `Fake`: `tab(page)` is that tab's, opened yet or not, and
  `refused()` lists what it refused
  ([attach.ts](../../fakes/whatnot/attach.ts)).
- `standard`; `addresses`, both made up, `live` in the shape that the
  owner gave; `nowhere`, for the browser's `proxy` setting; `planted`;
  and the types, `Show` in [show.ts](../../fakes/whatnot/show.ts).

To come, by slice:

```ts
const everySale: Show // 5
type Part = … | 'sales' // 5
type Show = { …
  numbered?: boolean // 5
  form?: Partial<Settings> // 6
}
type Happening = … // 5, each with its `at`
  | { kind: 'sale'; who: string; item: string } & ({ how: 'buy-now' | 'offer'; price: number } | { how: 'givvy' })
  | { kind: 'payment'; sale: number; now: 'failed' | 'mended' }
type Control = 'opener' | 'line' | 'button' // 6, and 7 adds 'send'
type Settings = { bid: number; seconds: number; late: number; sudden: boolean }
type Tab = { …
  open(tab: 'lineup' | 'sales'): Promise<void> // 5
  starts(): Start[] // 6, in order
  starting(how: 'begin' | 'hold' | 'refuse'): Promise<void>
  ignore(...names: (keyof Settings)[]): Promise<void> // 7 adds 'box'
  posts(): Post[] // 7
  posting(how: 'land' | 'hold' | 'refuse'): Promise<void>
}
type Start = { item: string; place: number; settings: Settings; began: number | null }
type Post = { words: string; came: number | null }
```

- `place` is the product's in the line-up, from 0. `began` and `came` are
  the show's times, null for what is held or was refused.
- `attach` takes any context, with the extension loaded too, once, before
  a tab of it opens a whatnot.com address.
- `Make` is [fake-from-capture's](fake-from-capture.md#3-interface),
  `page` and `pieces` alone, written again in
  [make.ts](../../fakes/whatnot/make.ts): neither imports the other.
- A mistake of the test's throws, as a `to` back or to no time does.

## 4. Acceptance

Each line is proved by a test of each thing it says, end to end in
`e2e/fake-whatnot/`, in Playwright's own Chromium with no extension,
behind `nowhere`, in a file of its own. Lines 1 to 9 are proved, line 9
on makes that its tests write. Lines 10 to 12 are those of slices 5 to 7.
That the helper's script runs on the page, its asks through the route, is
proved in `e2e/shell/`; that a script sees 500 lines that one step added
was tried by hand.

1. A test can open it at a whatnot.com address without the network. A tab at `addresses.live` gets the fake's page, secure, of `https://www.whatnot.com`, with its style, script and pictures. Each other ask is answered as the table says, and `refused` is empty after the page has opened. A route set after `attach` answers in the fake's place. A second `attach` throws. Without the fake, that tab opens nothing.
2. It has the live screen and another, and moves between them without a reload. `addresses.live` draws the five parts; any other address at the host, none. The link, Back and Forward each change address and screen with the fake asked for nothing, and the parts on the way back are other elements. A reload draws its address's screen.
3. The live screen is a page worth saving a copy of. Each part holds what its line of the table says, and the chat's box takes typing. The `video` is not paused, has not ended, and its time moves on, in both sizes. Each thing that a saved copy must not keep is there.
4. It can be told to change its structure (L1). After `rename`, `remove`, `remake` and `restore` the page is as the table of changes says, else as it was, and each label finds its control. A second `rename` gives a third set, and two runs the same sets. Each holds when told before the tab opens and, with no reload, while it is open; a reload keeps it.
5. It plays the same show every time, driven by the test's clock alone. After `to`, every happening up to and at that time is on the page, in order, and `now` gives that time. One step to a time and many show the same page, element for element. Through a whole show the page calls for no timer, frame or time, counted by the test. A `to` back throws and changes nothing. A reload, and a move away and back, show the page as it was; a `to` on the other screen, or before the tab opens, shows when the live screen is next drawn.
6. The standard show has chat lines, "joined" lines, questions and an auction that starts, counts down and sells. The page shows each row of its table, and the line of markup adds no element. In the first auction the time left reads 30 at 0:20, one less at each second, and 1 at 0:49; each bid shows with its bidder; at 0:50 the part and the chat tell the sale, and two products wait; at 0:55 nothing is on sale. The second ends unsold at 1:25, and waits. Each join is one more watching. `standard` holds every name and word the page shows of it, and each `say` that asks is marked. How a message begins: `questions`' line 1.
7. A test can give a show of its own. The page shows its start and plays its happenings. 500 lines at one time are all in the chat, in the list's order, after one `to`. `attach` refuses a show in each of Behaviour's five ways, a bid at the very time its auction ends among them, and names the happening. A start at that time is taken, and the winner's notice stands above that time's lines.
8. The show goes on, whatever is done to the structure. Lines added to a remade chat come in that same make. A part removed while the show went on shows, once restored, where the show stands. A `rename` in mid-show loses no line. Of two tabs of one context, a `to` or a change told to one leaves the other as it was.
9. It draws a make, and the show plays into it. With a make that holds a `div` inside a `p` and lacks a kind and a word's spot, the live screen is as "A make" says, element for element and no more, at each time of the standard show's table. The picture plays in the part's `video`, and with none there, none plays. Lines 4, 5 and 8 hold on this page too.  `attach` refuses a make that cannot be drawn.
10. It has a list of the show's sales, under a tab of its own. `open` changes the two tabs' marks and what stands under them in one turn, there and back, with the fake asked for nothing; it holds if told before the tab opens, and after a reload. Moved through the times of `everySale` with "Sold" open, the list shows each sale at its time, the newest on top: at 0:45 the word for a failed payment stands in the older of the two rows alike, and at 0:55 in neither. Opened only at the end, it is the same. In the standard show it holds the first auction's sale alone, from 0:50. That show `numbered` has `#1` there, and in the auction's place from 0:20 to 0:55; the second has `#2` while it runs, and none at 1:25. `everySale`'s names pass the standard show's test. A `sale` and a `payment` change the list alone. `attach` refuses Behaviour's three payments. Lines 2 to 5 and 8 hold with the sixth part, in sight and out of it, with a sale made meanwhile. A make with `tabs` and the two pieces is drawn as Behaviour says; without the pieces the list is marked `data-by-hand`; four tabs, and a `sales` without `rows`, are refused; without `tabs`, `open` throws.
11. An auction can be started on the page. By whole presses, a person's and a script's, the second product's menu opens, then its form, and its settings, all four changed, start its auction at the tab's time: it shows, it ends by its length, and `starts` gives that one start. Each length and late time can be picked and shows as Behaviour has it, after a `rename` too; the lengths come only with a press on `Time`. A click alone, a value put in with no event and another line of the menu start nothing. Each `out` and `Cancel` close; Escape and a press elsewhere do not. Started just before the show's own auction of that product, it takes the show's bids and sells. Each refusal begins nothing and stands in `starts`. Of two held, one begins. `starting`, `ignore`, `remove` and `restore` of each control and a show's own `form` do as Behaviour says. A reload keeps `starts` and the auction, and closes the form. Lines 2 to 5 and 8 hold. So does all this on a make with the three pieces, with `panel` and without. Without `menu` and `form` both are marked `data-by-hand`. A field of another sort takes nothing.
12. A line can be posted on the page. Words put in the box, by a person's typing and by a script, then a whole press of the button, stand in the chat once, as the seller's, below what the show had up to then and above what comes later; the box is empty, and `posts` gives that one line. One of markup adds no element, and two in a row stand in order. A click alone, words with no event, a script's `paste`, a blank box, and Enter where there is a button post nothing. `posting`, `ignore('box')`, and `remove` and `restore` of the button do as Behaviour says. A reload keeps `posts` and the lines, and empties the box. Lines 2 to 5 and 8 hold. So does all of this on a make with a field and on one with an editable element, each with made-up words in it and its button switched off; with no `send`, Enter posts; a box of another sort takes nothing.

## 5. Decisions

Each was taken by a helper and can be undone later. "Kept" is as the
owner answered on that day, a row without a mark on 22 December 2026.
"For review" is of 2026-12-23, where no other day stands.

| Decision | Why | What else was considered |
|---|---|---|
| It answers from inside the browser context, by Playwright's routes, and opens no port. | Tried: the page is secure, at a real whatnot.com address, and an extension's script runs in it. | A local server: a certificate to make. |
| The show has a clock of its own that only `to` moves, and the page sets no timer. | A test never waits. Playwright's clock moves none of the helper's timers (tried). | Timers in the page. |
| The live screen is made from a tab's show, time and changes alone, and a reload keeps them. | "The same show every time" is one rule. A live show does not start again at a reload. | A start at 0 with each load. |
| A show is data: one standard show, which holds the hard lines, and room for a test's own. A question is marked in the data alone. | A walkthrough looks for the show's words in a saved copy, and readers are proved on the hard lines. | A tame one. |
| The hand-made page is a guess. It has roles, labels and class names that mean nothing, and plants each kind of thing a saved copy must drop. | A page with nothing to scrub proves nothing of a capture (D12). No reader can lean on it (L1). | The structure as other tools have it: stale, or not to be copied (L9). |
| Three changes of structure: `rename`, `remove`, `remake`. | A reader must live through new names, and say so when its part is gone or made another way (L1). | `remove` alone. |
| The picture is drawn once and plays in a `video` from no file, in both sizes. | Tried on Chromium 153 and 159: it plays with no timer or frame, also when moved. Its silent sound moves the time on 153. | A video file. |
| What the builders do not know is kept plain: the addresses are made up, an auction has a fixed length, and its end shows for five seconds. | No builder has seen them, and a copy drops addresses (D12). | Guesses. |
| Proved end to end alone. The face gives `nowhere`. | Unit tests are looked for in `src/` alone. One proxy setting, said once (L5). | Unit tests: a coder's to set (D19). |
| Given a make, the fake draws it and adds only class names. A kind that it lacks is drawn by hand, marked. Kept, 23 December 2026. | The show must play on, and the mark keeps a reader off the guess (L1). | Nothing drawn there. |
| Of the standard show's three questions, one alone has no mark. Kept, 23 December 2026. | `questions`' line 1 names one such. | Two without. |
| The page's script is the project's TypeScript, made plain as it is served. Where the show stands is worked out beside the test, and the page draws it from one tree, of which `to` changes what differs. Taken, for review. | Lint and the type check hold the script, and one function the show's rules. One way to draw all. | JavaScript. The show played in the page. Parts made anew at each `to`. |
| A make that cannot be drawn is refused by `attach`, with what is wrong. Taken, for review. | A part of the show would be left out in silence (L1). | Drawn as far as it goes. |
| The list of sales stands in the line-up's place while "Sold" is open, and `open` opens it. Taken, for review, 2026-12-24. | So the owner's copies have it, and readers tell a list out of sight from a broken page. | Under the line-up. A press on the tab. |
| No row tells its kind, and an auction's item bears a number where the show asks. Taken, for review, 2026-12-24. | So it is on Whatnot's page. Landed tests hold the standard show without. | A number always. |
| An auction is started by a product's menu and form, and the show says what the form opens with. Taken, for review. | `page-run` finds each by shape and word. | Words told by the show. |
| Menu and form close by their own buttons alone. Taken, for review, 2026-12-24. | Nothing in the copies marks a dialog or a menu, so nobody knows that Escape closes them. | Escape too: a laxer fake. |
| A press counts only whole, and a field takes a value only at its event. Taken, for review. | Tried for `page-run`: a common kind of menu stays shut at a click alone. | Any click, any value. |
| After a start by a press, what can no longer happen in the show is left out. Taken, for review. | The show's bids can sell what was started. | An error. |
| A line is posted by a button, and by Enter only where a make has none. A make's box opens empty, and an editable one takes no script's `paste`. Taken, for review. | `page-post` presses Enter only then, and a copy's made-up words would end each line as `filled`. Its unit tests hold a box that takes a `paste`. | Both ways: a button not found would be hidden. |

## 6. Map

- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  where a fake lives and how a test may run.
- [PLAN.md, Decisions](../PLAN.md#decisions): D7, D12 and D15.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3, L5.
- [eslint.config.js](../../eslint.config.js): what lint holds here.
  [rules.mjs](../../tools/checks/rules.mjs): `cleanCapture`, what a copy
  may not hold.
- [fake-from-capture.md](fake-from-capture.md): the make.
  [shell.md](shell.md): the fake with the helper loaded.
- For slices 5 to 7, each with the owner's answers:
  [page-sales.md](page-sales.md); [page-run.md](page-run.md) and
  [page-post.md](page-post.md), "The way", Interface.
- [attach.ts](../../fakes/whatnot/attach.ts): the answers, and what is
  kept for a tab. [stand.ts](../../fakes/whatnot/stand.ts): the show's
  rules. [page/](../../fakes/whatnot/page/main.ts): the files it serves.

## 7. Open questions

None.

## 8. Built

Slices 1 to 4 landed by 2026-12-23, and three looks of that day added
slices 5 to 7. What they settled is in the sections above.

**The look after `page-run`'s (2026-12-24)** put slices 5 and 6 right by
the owner's copies and answers, with no trial. `fake-from-capture` has
yet to give the spots `tabs`, `rows`, `panel`, `length` and the
fields' words, and `sales` as a piece and no place.

affects: fake-from-capture
