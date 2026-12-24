---
module: status-block
state: approved
approved: 2026-12-23
kind: feature
phase: 3
order: 7
depends: [types, lifecycle, shell, page-health, screen, page-auction, fake-whatnot, fake-from-capture]
files: [src/status-block/**, e2e/status-block/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/status-block/ && pnpm -s e2e e2e/status-block/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of status-block", size: S, state: landed}
  - {id: 2, kind: build, title: "the block and its figures", size: S, state: todo}
---

# status-block: what is on sale now, in large figures

## 1. Purpose

Shows at the top of the actions' side what is on sale now: the item, the time left and the top bid in large figures, and how many are watching. It only shows.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills `screen`'s place `status`, across the top of the actions'
side, with what `page-auction` tells. It reads nothing of Whatnot's
page itself, starts and ends nothing, has no control, and uses no AI
(D4). "Tried" in this doc means on Chromium 159, on a page made for
it, before the module was written (Built).

**At its start** it asks `screen` for the place. Answered `taken` or
`none`, it does no more: nothing is read. Otherwise it hears
`page-auction`'s `read` and `watching`, and `page-health`'s `health`,
each with the life that `shell` gave it.

**What shows** is drawn anew within the call that tells of a change,
from what was told last and nothing else. The block has no clock and
reckons nothing: a figure is the text that `page-auction` gave.

| `page-auction` tells | The block shows |
|---|---|
| `selling` | the item, the time left, the price |
| `sold` | the item, and what it sold for |
| `unsold` | the item, and that it was not sold |
| `idle` | that nothing is on sale, and no item, though one may stand on Whatnot's page and wait |
| `unread` | that it waits for Whatnot's page. While `health` names the auction as off: that it is off, and where to look |

- **No old figure stays.** With `unread` the item, the time and the
  price are gone in the same turn: one that stands still while live
  would be taken for the true one. They are back as soon as
  `page-auction` tells a state again.
- What `page-auction` tells goes before what `health` says: the words
  for off show only while `unread` stands.
- The price is the top bid, or the opening price before the first
  bid. `page-auction` does not say which, so the word over it is true
  of both (Presentation).
- The item is the name that the line-up has. The number that Whatnot
  puts after it, as `#23`, and the buyer of `sold` are not shown.
- How an auction ended shows for as long as `page-auction` tells it: a
  sale while Whatnot shows it, `Not sold` while that item stands there
  unsold. Whatnot has no word for unsold, so `page-auction` tells it only
  of an auction that it saw run: after a reload the block reads
  `Nothing on sale` in its place.
- **How many are watching** shows beside the item in every state,
  also while the auction is off. While it is told as `null`, a dash
  stands in the number's place, and never a nought or an old number.
- The item and the figures are put in as text (D15).
- A figure is never cut, as `$1,2…` would read as another price. One
  too long for its room is drawn smaller, down to 16 px, and from there
  goes on in a second and a third line. One of more than 30 characters
  is no figure: the block then shows what it shows at `unread`.
- The price stands in the same spot however long the time is (tried).

While Whatnot's own screen shows, the block goes on out of sight, and
is right at the switch back.

**When its life ends** the place is empty, and nothing of the module's
is set.

**What it leaves to others.**

- Finding the auction, what its words are, and how soon a change is
  told: `page-auction`. The line that names what is off: `page-health`,
  in `screen`'s notice. The place's size and the shared look: `screen`.
- What is next, and starting it: `run-sheet`. Who bids: nobody shows
  it. Who won: `sold` names the buyer for `page-sales`, not for the block.
- Saying a change aloud to a screen reader: `run-sheet`'s line says
  what comes on sale (Decisions).

## 3. Interface

Its face is `src/status-block/index.ts`, which slice 2 writes, and the
build links the names here to their source.

```ts
const statusBlock: PagePart   // its line in shell's list of the page's parts, after screen

// e2e/status-block/hands.ts: for any module's end-to-end test.
function itemOnSale(page: Page): Locator   // the item's name: none in the page while no item shows
function priceNow(page: Page): Locator     // the large price, while on sale and once sold: none otherwise
```

- `PagePart` is `shell`'s; `Page` and `Locator` are Playwright's. The
  face exports nothing else: no module asks anything of the block. The
  hands hold this module's words for other modules' tests, as
  `try-run-next`.
- It depends on faces alone: `fill`, `read`, `watching` and `health`.
- It grows by a row of the table under Behaviour: a state that
  `page-auction` gains does not pass the type check until the block has
  words for it.
- A unit test calls the part with a life of `lifecycle`'s, after the
  real `screen` is started as [its doc](screen.md#3-interface) has it,
  with stand-ins for `read`, `watching`, `health` and `ask`.

## Data and state

No item of `store`, and nothing in the browser's storage. In the page
it holds what was told last: one state, one number, and whether the
auction is off.

## Presentation

Every word of the module's own. The open question asks whether they
are right. `Seiko 5` stands for an item's name.

| Where | Reads |
|---|---|
| at the top left, with an item | `Seiko 5`, on one line, the rest cut with `…` |
| at the top right, always | `41 watching`; with the number not told, `– watching`, and to a screen reader `Number watching not known` |
| on sale | `Time left` over `00:30`, and `Price` over `$17` |
| sold | `Sold for` over `$17` |
| not sold | `Not sold` |
| nothing on sale | `Nothing on sale` |
| waiting | `Waiting for Whatnot's page.` |
| off | `Off for now. Watch the auction on Whatnot's own screen.` |

The last two are in the words that [run-sheet](run-sheet.md#presentation)
has for the same two states. No line goes to the notice: `page-health`'s
stands there.

The place is 120 high, and 693 wide in a normal window on a 1920 by
1080 monitor. Inside 8 px above and below and 16 at the sides stand
three rows: the item and the number, 24 high; the small words over the
figures, 20; the figures, 56. A figure is bold, 56 px, its digits of
one width, some 42 px high as drawn: 11 mm on a 24-inch monitor. The
time has the left half and the price the right, and what an item sold
for the left. In a narrower place a figure is as large as its half
lets it be: in the narrowest, 315, `0:30` was 54 px and `$1,250` 36
(tried). `Not sold` and `Nothing on sale` are 28 px, the two sentences
20 with lines 24 high, three lines at most, and all of them stand
where the figures do. The item is 20 px and bold, all else 16. Light
on dark, in the shared look.

## 4. Acceptance

Proved by unit tests in `src/status-block/`, in jsdom, with the
stand-ins of Interface, and end to end in `e2e/status-block/`, in
Playwright's own Chromium, in a window 1920 by 950 where a line names
no other. The end-to-end tests start `screen`, `page-auction` and this
part from a bundle in a world of its own, as
[screen's](screen.md#4-acceptance) do, on the fake drawn from the
project's own make; that of line 9 goes through `shell`'s `loaded`. Where
that make has no piece for `idle`, which slice 6 of
[fake-from-capture](fake-from-capture.md#2-behaviour) adds, or no number
watching, `page-auction` cannot read it
([its lines 3 and 7](page-auction.md#4-acceptance)): the end-to-end tests
then hold the words for waiting or for off, or the dash, in its place,
and the unit tests hold the rest. The fake writes a
time as `30` and a price as `$17` alone, so the tests of a size and of
what is whole, those of the place, and the pictures start `screen` and
this part from such a bundle with stand-ins for `read`, `watching` and
`health`, which hand on whatever the test says. The build names each
test's file. Slice 2 is built once `page-auction` 2 has landed: handed the slice
before that, a helper reports it blocked. It needs nothing of that
module's slices 3 and 4. It writes the hands, and this module's own end-to-end tests
find the item and the price by them. `shots.spec.ts` saves a picture of
each row of Presentation's table from on sale to off, and of a long
item with a long price, at 693 and at 315 wide.

1. The time left and the top bid are readable from arm's length. With `00:30` and `$17`, and with `1m 5s` and `$1,250`, each figure is 56 px and bold in the window 1920 by 950, and light on dark by a contrast of 7 to 1 at least. In windows 1280 by 590 and 900 by 480, and with the video dragged until the actions' side is 360 wide, a figure of up to eight characters is 26 px at least. In each, and with `1h 12m 30s` and `$12,345.00`, every figure is whole. So it is with a time of `1 hour 12 minutes 30 seconds`, at 16 px or more. Whole is: its text lies inside its half, and nothing of the block lies outside the place or needs a scroll. The price's left edge is the same with a time of one character and of ten. By hand, the owner, in the try that ends phase 3: both are read at a glance from where the seller sits. Proved by a test of each, but the last.
2. They follow Whatnot's own figures within a second. In the call that tells a new time, a new price or both, the block shows them, to the letter, and the old ones nowhere. End to end, the standard show moved second by second from 0:20 to 0:49: within a second of each step the time and the price are what the fake's page then shows, and the item is the show's, to the letter, `$1`, `$4`, `$10` and `$17` among them. Proved by a test of each.
3. When nothing is on sale, it says so. At `idle` the block reads `Nothing on sale`, with no item and no figure, and both hands find none. End to end: at the start of the standard show, at 0:55 and at 1:30, where the make has a piece for `idle`; else it reads there as waiting or, once five seconds have gone by, as off, with no item and no figure. Proved by a test of each.
4. It shows how an auction ended, for as long as Whatnot does. At `sold`: the item, `Sold for` and the price, and no time. At `unsold`: the item and `Not sold`, and no figure. Neither changes in an hour of the clock with nothing told. At the next `selling` the new item and its figures stand alone. End to end: at 0:50 the first item and `$17`, and at 1:25, the show having stood at a second of the second auction before, that item and `Not sold`. Proved by a test of each.
5. When it cannot tell, it says that, and shows no old figure. At `unread` after `selling`, in the same call: `Waiting for Whatnot's page.`, with no item and no figure. Once `health` names the auction too: the words for off, to the letter. With `health` naming the chat alone: still waiting. With a state told while `health` names the auction: that state. At `unread` again after `health` named none: waiting. At `selling` with a time or a price of 31 characters: as at `unread`. End to end, during the first auction: after the fake's `remove` of the auction, waiting, then the words for off, with `page-health`'s line in the notice; after `restore`, what then stands. Proved by a test of each.
6. It shows how many are watching. The number stands as it is told, `41` and `1.2K`, in each of the five states and while the auction is off, and changes in the call that tells it. At `null` after a number it reads `– watching`, and the auction shows on. End to end: the show's number at its start and at 0:40. Proved by a test of each.
7. What strangers wrote is shown as text (D15). An item, a time, a price and a number that would be markup each show as their own characters, those of a figure in 30 at most, and add no element. An item of 300 characters, one of a single word among them, stands on one line, is cut before the number watching, and moves nothing. Proved by a test of each.
8. It has its place, and is in nobody's way (D18). The block lies inside `screen`'s place `status` and fills it, and `run`'s place has the same box in every state. No Tab stops in it. It holds no live region. A screen reader finds each figure right after the word over it, and `Number watching not known` in place of the dash. The accessibility check finds nothing in the place in each state. Where `fill` answers `taken` or `none`, neither `read`, `watching` nor `health` is called. No text is under 16 px, and `pnpm -s rules` holds the px. Proved by a test of each.
9. It leaves with its life, and leaves nothing. After the life has ended the place is empty and can be filled anew, the lives that `read`, `watching` and `health` were given have ended, and a state that the stand-in hands on changes nothing. End to end, on the built helper: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the block stands once. Proved by a test of each.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
the last two by one that looked it over, on 2026-12-24, and can be
undone later. The words are not among them, nor what shows after an
auction but for how long `Not sold` stands: those are the open
question's.

| Decision | Why | What else was considered |
|---|---|---|
| While the auction cannot be read, the figures go at once, and a sentence stands in their place. Taken, for review. | `page-auction` tells `unread` in the turn of the loss, for this very reason: a time that stands still misleads the seller in mid-sale. | The old figures, dimmed: still read at a glance as true. An empty block: it does not say why (D10). |
| It says it waits until `health` calls the auction off, and then where to look. Taken, for review. | A redraw of Whatnot's may take the place away for less than a second, and "off" flashing by would alarm for nothing. After five seconds the notice says it too, and the two agree. | One sentence for both. |
| A number that is not known shows as a dash. Taken, for review. | No other line names it ([page-auction](page-auction.md#2-behaviour)), and nothing acts on it: a sentence would be too much, and nothing at all would look like a fault of the block's. | Leaving the words out. A nought: false. |
| The time and the price have a half each, in one size, and a figure too long for its half is drawn smaller by its number of characters. Taken, for review. | Tried: at 693 wide every figure up to nine characters keeps its 56 px, none was cut at 315, and the price never moved as the time changed. The size comes from the style sheet alone, with nothing measured. | One line for both: the price jumps as the time gets shorter. A scroll or a cut: a wrong price. |
| The time has no colour for its last seconds. Taken, for review. | It is text to the block: to know the last ten seconds it would have to reckon with it. Whatnot writes `00:26`, by the owner's answer, but how it writes a longer time is not known, and a late bid may add time ([page-auction](page-auction.md#7-open-questions)). | Red for the last ten seconds. |
| Nothing in it is said aloud by itself, and nothing takes the focus. Taken, for review. | A time that changes each second would talk without end, and `run-sheet`'s line says what comes on sale. A seller on the keyboard gets to "Run next" with no stop between (D18). | The state as a live region: each sale said twice. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses. Taken, for review. | The size of a figure, and that it is whole, are Chromium's to show. | Unit tests alone, as the draft had it. |
| `hands.ts` gives any module's test the item and the price. Taken, for review. | [try-run-next](try-run-next.md) looks for what is on sale: a word of this module's held in its test would keep a slice here from landing. | Finding them by role and name: the words in two places. |
| `Not sold` stands for as long as `page-auction` tells it, which may be until the next auction starts. Taken, and kept, as the owner answered on 24 December 2026. | The owner's answer has `Nothing on sale` between two auctions, and passed over the offer to keep how the last one ended until the next one starts. It was given before it was known that Whatnot leaves an unsold item standing there with no word: this comes near that offer, for an unsold item alone, so it is the first to look at. The block has no clock, and both words say that no auction runs. | `Nothing on sale` some seconds after the end, nearer to the answer: a clock of the block's own, and a time to choose. |
| Neither the number after an item's name nor the buyer is shown. Taken, for review. | The owner settled the look with the name alone, and it is then the same name as in the line-up and in `run-sheet`'s line. Who won stands on Whatnot's own screen. | `#23` beside the name, which tells apart two items of one name. `to <buyer>` beside what it sold for: a viewer's name in large on the seller's screen. Both can come later, from what `page-auction` 3 and 4 give. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D8 for the screen, whose
  place for this block the owner has since moved
  ([screen's first question](screen.md#7-open-questions)); D1, D10,
  D15, D18.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, how it treats text, `shots.spec.ts`.
- [page-auction.md](page-auction.md), of which "What it tells", "How it
  reads a word", "The item's own number", "How many are watching",
  Interface, and lines 2, 3, 5 and 7 are what this module needs, with its
  second and third open questions on how Whatnot shows an auction and
  its end.
- [page-health.md](page-health.md): `health`, the part `auction` and
  its line.
- [screen.md](screen.md): the place `status` and its sizes, `fill` with
  styles, the shared look, how a test starts it.
- [run-sheet.md](run-sheet.md): the feature under it, and the words
  that the two share. [questions.md](questions.md): the pattern of a
  filler that keeps nothing.
- [shell.md](shell.md): the list of the page's parts, `loaded`.
  [lifecycle.md](lifecycle.md): a life.
- [fake-whatnot.md](fake-whatnot.md): the standard show, `to`, `remove`
  and `restore`. [fake-from-capture.md](fake-from-capture.md): the make,
  and its piece for `idle`.
- [try-run-next.md](try-run-next.md): the walkthrough that the hands
  are for.
- `src/status-block/index.ts`: the face, once slice 2 has written it.
- The shelf holds nothing for this module.

## 7. Open questions

### Is this the right look for what is on sale now, and are these the right words? It is a block across the top of the actions' side. In its top row: the item's name at the left, and at the right how many are watching, as "41 watching". Under that, in figures about 1 cm high: "Time left" over "0:30" at the left, and "Price" over "$17" at the right. The price is the top bid, or the opening price before anyone has bid. When it sells: "Sold for" over "$17". When nobody bid: "Not sold". Between two auctions: "Nothing on sale". While the helper cannot read the auction, the figures go at once, so that you never trust an old one, and it reads "Waiting for Whatnot's page."; after five seconds, "Off for now. Watch the auction on Whatnot's own screen." When it cannot find how many are watching: "– watching", which a screen reader says as "Number watching not known".

Decided: Yes, this look and these words, by the owner, 23 December 2026.

- Yes, this look and these words (recommended): the two figures you
  need while selling are the biggest thing in the block, and each stays
  in its spot. How an item sold shows for as long as Whatnot itself
  shows it.
- Yes, but "Top bid" in place of "Price": plainer once somebody has
  bid. Before the first bid it stands over the opening price, which
  nobody has bid yet.
- Yes, but keep how the last one ended until the next one starts:
  between two auctions it then reads "Nothing on sale", and under it
  "Last: Seiko 5, sold for $17" or "Last: Seiko 5, not sold". A little
  more to read. After a reload it starts empty.
- Other words, or another look: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of status-block (2026-12-23).** Every section written,
from the designs of `page-auction`, `screen`, `page-health`,
`run-sheet` and `fake-whatnot`. No code landed. What the doc gives as
tried was tried outside the repository, in Chromium 159 with
Playwright's own, on a throwaway block in a shadow root, 120 high and
693, 474, 360 and 315 wide, in each state: nothing was cut or stood
outside its half, an item of markup added no element, and the price
stood still through times of one to ten characters. The longest,
`1h 12m 30s` beside `$12,345.00`, were 52 px at 693 wide and 21 at 315;
a time of 28 characters stood whole at 315, 16 px in three lines.
Not tried: the font of the owner's own computer, the real `screen`, and
the parts it stands on, which are not built. Acceptance went from three
draft lines to nine: the three are lines 1 to 3, made observable. The
block was moved in the title and the Purpose from above the video to
the top of the actions' side, as the owner settled in `screen`'s first
question.

**The look after `page-auction`'s look (2026-12-24).** `page-auction` now
tells `unsold` only of an auction that it saw run, takes the number off
an item's name, and gives the buyer; the owner has told how Whatnot
writes the time. Put right: when `Not sold` and `Nothing on sale` show,
lines 1 to 4, the decision on the time's colour, and two decisions more.
No word is changed, but `Not sold` may stand until the next auction, where
the owner's answer has `Nothing on sale` (Decisions). Nothing new was tried.
