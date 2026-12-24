---
module: page-sales
state: approved
approved: 2026-12-24
kind: page-reader
phase: 3
order: 4
depends: [types, lifecycle, page-health, page-lineup, page-auction, fake-whatnot, fake-from-capture]
files: [src/page-sales/**, e2e/page-sales/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/page-sales/ && pnpm -s e2e e2e/page-sales/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-sales", size: S, state: landed}
  - {id: 2, kind: build, title: "each sale, once, with who and what", size: M, state: todo}
  - {id: 3, kind: build, title: "payments that fail, and givvies won", size: S, state: todo}
  - {id: 4, kind: build, title: "an auction's sale, as it is made, from the auction's place", size: S, state: todo}
---

# page-sales: who bought what, from the page

## 1. Purpose

Reads from Whatnot's page each sale that it shows: the buyer, the item and its number, and the price. An auction's sale it tells as it is made; buy-nows, offers, givvies and payments that failed, when the seller has Whatnot's list of the show's sales open. It reads only, and keeps nothing. `page-auction` tells what is on sale now; this tells what was sold.

## 2. Behaviour

A library in the page's script, which others call: `show-log` and
`live-labels`. It has no words of its own, keeps nothing past the
page, changes nothing in Whatnot's page, and sends nothing.

**Where a sale stands.** By the owner's answers and copies, in two
places:

| Place | There | Holds |
|---|---|---|
| the auction's place, which [page-auction](page-auction.md#2-behaviour) reads | all the time | the last auction, once it sold: buyer, item, number, price |
| the list, under the tab "Sold" | only while that tab is open. The products are then not on the page, and "Run next" is off ([page-lineup](page-lineup.md#2-behaviour), "The tabs") | every sale of the show, of each kind, the newest on top |

So with "Auction" open each auction that sells is told at once. A
buy-now, an offer, a givvy and a failed payment are told once the seller
opens "Sold" on Whatnot's own screen: then all that came since, and
nothing twice. The reader never opens the tab itself (D16). It tells
its listeners whether the list is in sight, so that they can say so.

**The list** is found by two needs for the part `sales` with
[page-health](page-health.md#2-behaviour), which looks for a place, and
says when it is lost and when it is back:

| Need | Its place | Stands |
|---|---|---|
| the first | `tabs`: what holds the row of tabs over the products. It fits only with exactly one tab open | as long as the listeners' lives |
| the second, in the life that the first gives | `sales`, beside that row of tabs: the element whose children are the sales | while "Sold", the fifth, is the open tab |

- Another tab open is no fault: no line says that the sales are off. A
  row of tabs that cannot be read is one, as a list missing under "Sold"
  is.
- The tabs are found, and the open one told, by `page-lineup`'s own
  finder, so the two cannot differ (L1). The list is known by what a
  saved copy keeps, a role, a label, names and nesting, never a class
  name.
- **An element is the list only where it is empty, or a row in it gives a
  buyer.** A product that waits has its name at the very spot where a sale
  has its item, and never a buyer. The finder looks at the tab too, at
  each look. So whichever of tab and rows changes first, no product is
  told as a sale.
- When a list that was found becomes something else, the reader asks
  `whole` in that turn, which finds the place lost.

**A row** is a child of the list. The owner's six have one shape: a
picture, then the item's name with its number, the description, how many,
`Buyer:` with the name in a button, and `Sold for $5`, and a button for a
note. One of a shape that slice 2 lists as no sale is passed over. Any other is a sale, with each word that can be read, and
`null` for each that cannot.

**A sale** is plain data ([types.md](types.md#2-behaviour)):

| Word | Is | `null` when |
|---|---|---|
| `id` | the sale's lasting identity, below | never |
| `buyer` | the buyer's name alone, without Whatnot's words around it | it is not there once, or is empty |
| `item` | the item's name, without its number, as the list of products has it | the same |
| `number` | the number that Whatnot puts after the name, as `#26` | the name ends in none |
| `price` | the figure: `Sold for $17` is `$17` | there is none, or there are two |
| `kind` | `auction` for a sale that was seen in the auction's place | it was seen in the list alone. A row has no word for its kind, and all look alike (the second open question) |
| `failed` | whether the page shows that the payment failed. `false` says only that no failure shows, never that the sale is paid: a payment that waits is `false`. Slice 3 adds it | the sale was seen in the auction's place alone, which says nothing of a payment; or its row says something of it that is not on this module's list |

A name is the characters of its texts, with the white space at the
ends gone and each run of it one space; a picture gives none. The figure
of a price, and the parting of a name from its number, are
`page-auction`'s own functions, so that an item and its sale read alike. Nothing is filled in from elsewhere: not from the
chat's line about a winner, nor a kind from a price or a number (D16).

**What it tells.** `read` hands a listener:

| When | `hear` is told |
|---|---|
| within `read`, first; then each time it changes | `list`: whether the list is in sight. An element made anew within a turn changes nothing |
| within `read`, after that; up to a second later while a row is half there | `stood`: every sale known by then, the oldest first. With none, an empty list |
| the list is first seen, where it was not at `read` | `stood` again, with those not told yet. With none, nothing |
| sales come: an auction sells, a row comes, or the list is seen again with new ones | `came`: the new ones of one word of the page, the oldest first |
| a word of a sale that was told is another one now, as `failed` | `changed`: those sales, whole, each under the `id` it had. A `failed` that goes from `null` to `false` is no news |
| the same rows are put in anew; a row leaves; the list goes out of sight | of the sales, nothing |

- `stood` says that nobody knows when the sale was made, `came` that it
  was made since the reader last looked where it stands.
- **Once** is for as long as somebody listens on this page. After a
  reload, and in a second tab, a sale has the same `id`, and the listener
  knows by it what it has dealt with. A sale seen in both places is one.
  Seen in the list first, it is a `changed` when the auction's place
  gives its `kind`; and the list takes no `kind` away.
- **A row that is half there waits.** Where the buyer, the item or the
  price of a row cannot be read, the row is told once it can be, or as it
  stands after one second. While one stands in a list that is seen for the
  first time, `stood` waits with it, and what comes meanwhile waits behind
  `stood`. What becomes readable later is a `changed`.
- **A givvy won** is a row like any other, as the owner thinks: its
  winner is the buyer, and its price is what stands there. Where none
  does, it is told after the second, with `null`.

**The identity.** `id` is a text to compare and to keep. Nothing is
read out of it, and it may hold the buyer's name: whoever keeps it
treats it as a name (D3, D17).

- It is made of the buyer, the item and the number, and which one it is
  among the sales with those same words, counted from the oldest. The
  price is left out: the two places might write it differently.
- Where the name has no number, the price stands in for it. Two equal
  purchases are then two, since the list holds the show from its first
  sale (the third open question).
- A sale with no number, in the auction's place, is left to a list that
  is in sight. Else it counts as one more than those known,
  and only where an auction ran since the last such sale was told.
- When a sale's words change in a list that is in sight, as when the
  seller mends an item's name, it is the same sale for as long as this
  page is open: a row with words not seen before, in the element of a
  sale whose words stand nowhere any more, with the same buyer or one
  that could not be read. A later sale with the old words has an `id` of
  its own.

What cannot be known, for a listener to meet:

| What happens | What comes of it |
|---|---|
| the words of a sale change while the list is out of sight, or before a reload or in another tab | it has another `id`: it may be logged or labelled twice |
| after a reload, a new sale comes with the words that a mended one had | it has the `id` that the mended one had: a listener that kept that one takes it for a repeat |
| an auction's sale was told from its place, and its row lacks the buyer or the item for more than a second, or has no number and writes the price another way | it is told again, under another `id` |
| the next item is on sale before the page showed that the last one sold | that sale is told when "Sold" is opened |
| the seller does not open "Sold" again before the show's page is left | what was no auction is told to nobody |
| with no number: one of two equal sales leaves the list and a third comes; or, after a reload, an auction sells just like an earlier one with the list out of sight | the new one is taken for a repeat |

**One reading serves every listener.** It starts with the first and
stops with the last: no line in `shell`'s list. A listener set later
is told `list` and `stood` at once, with every sale known and the `id`s
that the others have. One that throws keeps no other from hearing: its
error goes to the browser as an uncaught one of the script's world.

**The two places fail apart:** with one off, the other is read on.

**It ends** for a listener when that listener's life does, or at the
function that `read` gave back. On a life that is over, `read` sets
nothing.

**What it leaves to others.**

- What the seller reads while the list is out of sight: `live-labels`'
  and `show-log`'s, which hear `list`.
- Which show a sale is of: an `id` is the sale's within its show. That
  a sale is kept and printed once over a reload and two tabs is
  `log-store`'s and `live-labels`', by the `id`.
- What to do with the sales of `stood`, with a `null`, and with a payment
  that failed after its label was printed: the listener's. So is the
  time of day.
- How many were bought in one buy-now, a sale that is cancelled, a list
  that the seller has searched, and one of which Whatnot draws only the
  part in sight: `docs/QUEUE.md`.

## 3. Interface

Its face is `src/page-sales/index.ts`, which slice 2 writes. The build
links each name here to its source.

```ts
function read(life: Life, hear: (event: Sales) => void): Stop

type Sales =
  | PageEvent<'list', { seen: boolean }>
  | PageEvent<'stood' | 'came' | 'changed', { sales: readonly Sale[] }>
type Sale = {
  id: string
  buyer: string | null
  item: string | null
  number: string | null
  price: string | null
  kind: 'auction' | 'buy-now' | 'offer' | 'givvy' | null   // slice 4 gives `auction`; no other yet
  failed: boolean | null                                   // slice 3 adds it
}
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
- The three other kinds are there because `log-store` has a word for
  each. Until a copy or an answer shows a sign of one, it is `null`.
- **What it asks of `page-health`:** a new part, `sales`, after
  `auction`, which slice 2 adds as [its
  Interface](page-health.md#3-interface) says, with `affects:
  page-health`.
- **What it asks of `page-lineup`,** before slice 2: on its face, for
  `page-*` modules, what its finder has: the elements of a page that fit
  as `tabs`, and which tab of one is open.
- **What it asks of `page-auction`.** Before slice 2: on its face, the
  two rules that this module shares, one that gives the figure of a price
  out of a text, or `null`, and one that parts a name from the number
  after it. Before slice 4: two more words of `sold`, `buyer`, the
  bidder's name without Whatnot's words around it, and `number`, as
  `selling` has it.
- **What it asks of `fake-from-capture`,** before slice 2. `sales` is no
  place of the page: a make's page has the products. The list is a piece,
  cut from the newest copy that has "Sold" open: what stands there in
  place of the products, without its rows, with a spot for the element
  that holds them; and from the same copy a piece for a row, with a spot
  for `item`, `buyer` and `price`. The copy of 23 December 2026 at
  23:26:41 has all of it. And, on the page, a spot for the row of tabs.
- **What it asks of `fake-whatnot`,** before slice 2. The list stands
  where the products do, never beside them: a test has "Sold" opened, and
  "Auction" again, and the tabs' marks and what stands under them change
  together. The show goes on meanwhile. The list holds every sale from
  the first, the newest on top, with no word for a kind. An item has a
  number after its name in the auction's place, on sale and sold, and the
  same in the list. A show has a sale of each kind, two equal purchases, a
  payment that fails and one put right, and the sales stand again after a
  reload. `remove`, `remake` and `restore` take the list while it shows.
- It grows by a field of `Sale`. A new kind is a design's.
- A unit test of a module that hears the sales gives a stand-in for
  `read`, which hands it events of the test's own, a sale with a
  `null` in each word and a list out of sight among them.

## Presentation

A person reads no word of this module's own. While the sales are off
they read `page-health`'s line, in `screen`'s notice, in the words
that the owner settled in [its doc](page-health.md#presentation) and,
for this part's name, in the fifth open question here. These are all the
lines there are:

| When | The line |
|---|---|
| the sales alone are off | `Off: the sales. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.` |
| with another part | `Off: the auction, the sales. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them.` |

Neither shows because another tab than "Sold" is open. Where the row of
tabs cannot be read, the line-up is named too.

## 4. Acceptance

Lines 1 to 6, 8 and 9 are proved by unit tests in `src/page-sales/`, in
jsdom under Vitest's fake clock, on the real `lifecycle`, `page-health`,
`page-lineup` and `page-auction`, on pages that the tests make in the shapes that the
copies show, with "Sold" open but where a line says otherwise. Where a
line says so, it is proved too end to end in `e2e/page-sales/`: in
Playwright's own Chromium with no extension loaded, behind `nowhere`,
with the project's own make handed to the fake, and `read` called from a
bundle of the test's own in a world of its own, as
[page-video's](page-video.md#4-acceptance) does. Slice 2 does lines 1, 2,
4 to 7 and 9, slice 3 line 3, slice 4 line 8. The build names each test's
file.

1. Each sale of the list is given out once, with buyer, item, number and price. With three sales standing, `hear` is called within `read`, twice: `list`, seen, and `stood`, the oldest first, each with its words as Behaviour's table has them, and `kind` `null`; with none, `stood` with an empty list. With one of the three half there, `stood` comes a second of the clock later, or a turn after the row is filled, with all three, and none is told as `came`. A turn after a row comes, `came` with that sale; after three in one turn, one `came` with the three, the oldest first. After the same rows are put in anew in one turn, and after every row's words move one element on and a new sale takes the first, only the new sale is told. A row of a shape listed as no sale is in no event. `$5 As Seen #26` is the item `$5 As Seen` and the number `#26`; a name with no number has `null`. A buyer that would be markup comes as its own characters. A listener set later is told `list`, and `stood` with the `id`s that the first was given. What `hear` is handed comes back the same from a structured clone. End to end: with "Sold" open through a fake show with a sale of each kind, each comes in one `stood` or `came` and in no other, with the show's own words, and the fake was asked for no page. Proved by a test of each.
2. Each sale has a lasting identity, the same after a reload and in a second tab, by which another module knows it again. Two sales with the same buyer, item, number and price are two, with two `id`s, whether they come in one turn or in two; so are two that differ in the number alone, or in the buyer alone. With the same number and another way to write the price, the `id` is the same. A reading begun anew on the same rows, as by another script, gives each the `id` it had, where no words changed in between. After an item's name changes in a row, `changed` has the new name under the old `id`; the rows put in anew after that tell nothing; and a new sale with the old words comes under an `id` of its own. End to end: after a reload in mid-show, and in a second tab moved to the same time, each with "Sold" opened, `stood` holds the same `id`s in the same order, two equal purchases among them. Proved by a test of each.
3. A payment that fails, and one that is put right, is told for the sale it belongs to. A turn after a row shows a failed payment, `hear` is told `changed`, once, with that sale alone, its `id` and `failed` true; after the row no longer shows it, or shows Whatnot's word for one put right, `changed` with `failed` false. Of two equal sales it is told for the one whose row shows it. One that fails while another tab is open is told so when "Sold" is opened again. A sale that stands with a failed payment is in `stood` with `failed` true, and one that comes so in `came`. With Whatnot's word for a payment still waiting, `failed` is `false`; with a word on payment that is not on the list, `null`. A givvy's row with no price is told once, after a second of the clock, with its winner, its item and `price` `null`; one that reads `Sold for $0` at once, with `$0`. End to end: the givvy of the fake show is told once, with its winner; a payment of the fake show fails and is put right, and is told so for its sale, and after a reload between the two it stands as failed. Proved by a test of each.
4. What it cannot read of a sale it leaves out and says so: it never guesses a name (D16). Beside a row that can be read, with a buyer, an item or a price that is missing, empty, or there twice, that word is `null` and the others are given; and a row of a shape not known is a sale with each word `null`. With the winner's name in the chat, a row without a buyer still gives `null`. A row that comes without its buyer is told to nobody for one second of the clock, and then once, as it stands; where the name comes within that second, `hear` is told the sale once, whole, a turn after; where it comes later, `changed`, under the same `id`. The same for a row without its item, and for one without its price. Proved by a test of each.
5. When the list cannot be found or read, it says so through `page-health`. With "Sold" open and no element that fits, with two, and with rows of which none gives a buyer; and with no row of tabs, with two, with no tab open and with two open: `hear` is told `list`, not seen, and `stood`, empty; `whole` says no for `sales`, and at five seconds of the clock `health` hears `sales` off, with its line as Presentation has it, word for word. When a list that was found becomes one of these, `list` is told once, and no sale that comes to it is told. Put back as another element with one sale more, within a second of the clock `hear` is told `list`, seen, and `came` with that one, and nothing of the others. An element made anew in one turn with the same rows tells nothing. End to end, with "Sold" open: after the fake's `remove` of the list, and after its `remake`, `whole` says no, and a buy-now made then is told to nobody; after `restore` it comes, once; after `rename` the next one is told. Proved by a test of each.
6. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though sales come and tabs change, nor for a row that was waiting. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `sales`, and the module has no observer and no timer set, and a listener set after that is told `stood`. On a life that is over `read` sets nothing and calls nothing. Where one listener throws, the other is told the same, the next sale still comes to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of found, read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each.
7. It reads the sales of Whatnot's real page. Slice 2 first reads the outline of the copy of 23 December 2026 at 23:26:41, of the column with the tabs, `make.json` and the map in `src/fake-from-capture/whatnot.ts`. Its entry under Built says which tab is "Sold", by what it knows `sales`, where in a row each word stands, and which shapes are no sale. It builds where the make has the list and a row, and the buyer, the item and the price each stand at a spot of their own. Otherwise it builds nothing and reports the slice blocked: what to read is then a design's to say. Slice 3 does the same for a row whose payment failed, and for a givvy's row where a copy shows one of another shape; a shape that no copy shows is a sale with what can be read. No copy shows "Sold" before the first sale: should no empty list stand there, the line shows until the first one (`docs/QUEUE.md`). That it is so on a real show, and that an item has the same number in both places, is for the owner's tries that end phases 3 and 4. By hand.
8. An auction's sale is told as it is made, whatever tab is open. With "Auction" open: a turn after the auction's place shows that an item sold, `hear` is told `came` with that sale, `kind` `auction`, `failed` `null`, and the rest as the place has it; with that place showing one at `read`, it is in `stood`. Then, with "Sold" opened, where that sale stands with others and no payment failed, `stood` has the others alone, and nothing is `changed`; with its payment failed there, `changed` has it; and with the list seen before, `came`. Seen in the list first, it is told `changed`, once, with its `kind`, which it keeps when the list is read anew. After a reload the place and the list each give the `id` that the sale had. With `unread` between two looks at one sale, it is told once. With no number: two equal auctions one after the other, "Auction" open, are two `came`, and a list with three such then tells one more; with the list in sight, the place tells nothing and the list tells the sale once. With the auction off, the list is read on, and with the tabs unreadable each auction is told. End to end: a fake show moved with "Auction" open past its sold auction, a buy-now and an offer tells the auction at its time; with "Sold" opened, the two others, once; with "Auction" open again, nothing more. Proved by a test of each.
9. It tells a list out of sight from a page that Whatnot changed, and no product as a sale. With each other tab open at `read`, over rows in a product's shape: `hear` is told `list`, not seen, and `stood`, empty, and through a minute of the clock `health` hears no part off and `whole` says yes. With "Sold" then opened, `list`, seen, and `stood` with what stands, within a second of the clock; with an empty list there, `list` alone, and the first sale after that is `came`. With another tab opened, `list`, not seen, once, however many tabs follow. With "Sold" opened again, `came` with the sales made meanwhile alone. All of this holds with tab and rows changed in one turn, a turn apart and 0.3 seconds apart, in either order, with the rows in the same element and in a new one: no event has a product in it. With the sales called off, another tab opened takes the line away. End to end, by the tabs of the fake: "Sold", "Auction" and "Sold" again through a show tells each sale once, and `health` hears no part off in six seconds. Proved by a test of each.

## 5. Decisions

Each was taken by a helper: on 2026-12-23 by the one that designed the
module, the last six by the look of 2026-12-24. Each can be undone later.
What Whatnot shows, where and in which words, is not among them: that is
the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| Superseded by "An auction's sale is read where it is made". The sales are read from a list of them on Whatnot's page, and from nowhere else. | It holds a sale after a reload. | The chat's notice of a winner. The Seller API's orders: a token, and phase 5. |
| Superseded by "`id` is made of the buyer, the item and the number". `id` is Whatnot's order number where a row shows one, and else is made of the row's own words with a count of equals. | It can only come from the page. | A number counted as sales come. The place in the list. An id in an attribute: a copy keeps none (D12). |
| A sale whose words changed keeps its `id` while the page is open. Taken, for review. | Sellers mend names in mid-show, and the label would print twice. Without a note of the old words, a list drawn anew gave it a second time (tried). | The element alone: Whatnot may use a row's element for another sale. |
| In doubt a sale is told twice and not left out, but for the repeats under "The identity", where two sales had the same words to the letter. Taken, for review. | A label too many is thrown away; a sale with no label must never pass unseen ([live-labels.md](live-labels.md)). | Counting up whenever an equal one comes back: a redraw in two steps gives sales twice. |
| What cannot be read is `null`, in a sale that is still told. Taken, for review. | The seller learns that something was sold and looks at Whatnot's screen (D10). | The whole list off at one row, as `page-lineup` does: it would stop every label. |
| A half-read row waits one second, and `stood` with it. Taken, for review. | A page may put a row in and fill it a moment later. | No wait: a label with no name. Waiting until it is whole: a sale that nobody hears of. |
| `failed` is true, false or not known, and says nothing of "paid". Taken, for review. | It is all the label needs. | A list of states: words that nobody has seen. |
| The list has a part of its own in `page-health`, `sales`. Taken, for review. | A break in it must be said by its own name (L1). | The part `auction`: "Run next" would halt over it. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both. Taken, for review. | As the readers before it have it. | Unit tests alone. |
| An auction's sale is read where it is made, in the auction's place, and all else from the list while "Sold" is open. Taken, for review. | The list has to be opened (the first open question), and with it open "Run next" is off. The auction's place is there under every tab, so an auction's label prints at once, with nothing asked of the seller (D1). | The list alone: no label until "Sold" is opened. "Sold" left open: no "Run next". The helper going to "Sold" and back after each sale: presses that nobody made (D16). A button for it: `docs/QUEUE.md`. |
| A listener is told whether the list is in sight. Taken, for review. | A buy-now waits for "Sold" to be opened, and only a listener with words on the screen can say so. | The line that the sales are off: false. Silence: it would pass for "nothing sold" (L1). |
| `id` is made of the buyer, the item and the number, with a count of equals. Taken, for review. | No row shows an order number, and the owner reads a number after each item in both places. One sale has then one `id` in both. That the number is the same in both nobody has seen: were it not, each auction would be told twice, and the owner's try shows it. | The price in it too: written differently in one place, it doubles each sale. The buyer left out: two products of one name may bear one number. |
| A list of sales is known by a buyer in it. Taken, for review. | Tried: by an item or a buyer, a product was told as a sale as the seller went back to "Auction". By the buyer, with the tab looked at in the finder, none was, in twelve orders of change. | The tab's mark alone: wrong for a moment, should Whatnot change the rows first. |
| No kind is told but `auction`. Taken, for review. | The rows have no word for it, and one seen in the list alone may be an auction's, from before a reload. | `buy-now` for all others: a guess on a label and in the log (D16). |
| An auction's sale is a slice of their own, the fourth. Taken, for review. | `show-log` and `live-labels` need it as it sells, and it waits for `page-auction`'s two words. | All in slice 2: more than its size. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D10 and D16 for saying
  what cannot be told, D12 for copies, D3, D15, D17, D20 and D22 for
  buyers' names.
  [LESSONS.md](../LESSONS.md#the-lessons): L1, L5, L7.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a `page-*` module may use.
- [page-health.md](page-health.md): `need`, `whole`, `health`;
  [parts.ts](../../src/page-health/parts.ts) is where slice 2 adds it.
  [lifecycle.md](lifecycle.md): a life, `watch`, `after`.
  [types.md](types.md): the shape of an event.
- [page-lineup.md](page-lineup.md): the reader to take the pattern
  from: "The tabs", two needs, and a list whose rows Whatnot may reuse.
- [page-auction.md](page-auction.md): `sold`, when it is told, "How it
  reads a word" and "The item's own number".
  [page-video.md](page-video.md): the pattern of an end-to-end test with
  no extension.
- [whatnot.ts](../../src/fake-from-capture/whatnot.ts): the row of tabs,
  and the auction's place once sold, as the copies have them.
  [The copy with "Sold" open](../../captures/whatnot-page-2026-12-23-232641.txt),
  from line 180 on.
- [fake-from-capture.md](fake-from-capture.md): "The map".
  [fake-whatnot.md](fake-whatnot.md): a show, `remove`, `remake`,
  `restore` and `rename`, a make, `nowhere`.
- [live-labels.md](live-labels.md), [show-log.md](show-log.md): who
  hears it. [log-store.md](log-store.md): who keeps it, by its `id`.

## 7. Open questions

### While you are live, where on Whatnot's own screen do you see what has been sold in this show, with who bought it, the item and the price? The helper reads your sales from there, for the labels and the show's log, and can read them only while they are on the page.

Decided: In a list that I have to open, by a tab or a button, by the
  owner, 23 December 2026.

- In a list of this show's sales that is there all the time, also
  before the first sale, when it is empty (recommended): it is what
  this part is designed for, and nothing needs to change.
- In a list that is there only once something has sold: until then
  the helper's notice reads, with nothing wrong, "Off: the sales. The
  helper cannot find what it needs for it on Whatnot's page. Use
  Whatnot's own screen for it." It goes by itself at the first sale.
- In a list that I have to open, by a tab or a button: with the
  helper's screen in front you could not open it, so this part is
  designed anew before it is built.
- There is no such list, or only a line that passes by: answer with
  what you do see. This part is then designed anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### How does one sale read in that list, from its first word to its last? The helper puts the buyer, the item and the price on a label, and tells an auction, a buy-now, an offer and a givvy apart. Your saved copies of Whatnot's page hold no words, so the builders cannot see which is which.

Decided: The item's name with its number first, as "$5 As Seen #26",
  then its description, "Qty: 1", "Buyer: <the buyer's name>" and "Sold
  for $5", and a button for a note. No order number and no word for the
  kind is seen. Buy-now sales, offers and giveaways: I think they look
  the same, by the owner, 24 December 2026.

- The buyer's name, the item's name and one price, and a word for the
  kind: "Auction", "Buy It Now", "Offer" or "Giveaway" (recommended):
  a givvy has no price, and no sale has an order number. The four
  words are the builders' guess, and one tap if they are right.
- The same, with an order number, or with other words for the kinds:
  answer with one sale of each kind exactly as it reads. An order
  number makes sure that no sale is ever taken for another.
- Nothing says which kind a sale is: the helper then gives buyer, item
  and price, and says that it does not know the kind. A label cannot
  bear the mark of a givvy.
- Something else, as two prices or two names: answer with one sale
  exactly as it reads, and say which word is which.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When you load Whatnot's page again in the middle of a show, which sales stand in that list? The helper keeps no list of its own on the page, so this is how it knows a sale again and prints no label twice.

Decided: All of this show's sales, from the first, with the newest on
  top, by the owner, 24 December 2026.

- All of this show's sales, from the first, with the newest on top
  (recommended): each is known again, and two purchases that are alike
  stay two.
- All of them, with the newest at the bottom: just as good, and the
  builders read the list the other way round.
- Only the latest ones, and each has an order number: each is known
  again by its number. A sale that has left the list while the page
  was closed is missed.
- Only the latest ones with no order number, or none at all: after a
  reload the helper could not tell a new sale from an old one just
  like it, so this part is designed anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When a buyer's payment does not go through during the show, what does Whatnot show you, and what when it is put right? NotBot marks such a sale for you, and the helper is to do the same, on the sale that it belongs to.

Decided: I have no clue what it looks like on the sales list, but I
  think it says something like: payment pending. This is a guess and not
  checked on a show, by the owner, 24 December 2026.

- The sale stays in the list and bears the words "Payment failed",
  which go away when it is put right (recommended): the words are the
  builders' guess, and one tap if they are right.
- The sale stays in the list with other words: answer with them
  exactly as they read, for a payment that failed, for one that is
  waiting, and for one put right.
- The sale leaves the list, or it shows in another place than the
  list: answer with what you see. Marking a failed payment is then
  designed anew before it is built.
- I do not see it on the live screen, only in NotBot or afterwards:
  the helper then cannot tell it from the page, and how else is
  designed anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Are these the right words for when the helper cannot find your sales on Whatnot's page? "Off: the sales. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it." With another part off too, it reads "Off: the auction, the sales." and goes on in the same way. The line is the one you settled for the other parts, and only "the sales" is new.

Decided: Yes, "the sales", by the owner, 23 December 2026.

- Yes, "the sales" (recommended): short, like the chat and the
  auction, and true for buy-nows and givvys as well.
- "who bought what": says more plainly what is missing, and is longer
  to read while live.
- "the sales, so no labels print": says what it means for you, but it
  is wrong for a seller who has labels off.
- Other words: answer with them.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Is a saved copy of Whatnot's page in the project that was made while your sales were on the screen? The builders know the page only from your copies, and a copy shows one moment. One press of Capture late in a show, with an auction won, a buy-now, an offer and a givvy among the sales, and if it happens a failed payment, shows them all.

Decided: Yes, but with no failed payment in it, and the builders start
  with it: the copy of 23 December 2026 at 23:26:41, with "Sold" open
  and six sales. Which kinds of sale they are is not known. The products
  are not on the page in it: Whatnot shows either the products or the
  sales, by the owner, 24 December 2026.

- Yes, with at least an auction won and a failed payment among the
  sales (recommended): you answer this once a conversation has told
  you that the file is in the project. Whatever kind is not in it, the
  helper says that it does not know, until a later copy shows it.
- Yes, but with no failed payment in it, and the builders start with
  it: the sales are read, and the mark for a failed payment waits for
  a copy that shows one.
- Not yet, wait for it: nothing of this part is built until then.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-sales (2026-12-23).** Written before any copy was
in. Tried in Chromium 159, on a made-up page of 40,000 elements: 1,000
standing sales were read in 6 ms, and each of 200 more took 4.4 ms.

**The look after `fake-from-capture` fix-0bf59d (2026-12-24).** The
design took the list to stand beside the products all the time, and a row
to name its kind. By the owner's answers and copies it stands only under
the tab "Sold", in place of the products, and names none. `depends` gained `page-lineup` and `page-auction`. Tried outside the repository,
in jsdom, by a throwaway reader on the real `page-health` and
`lifecycle`: of the owner's eleven copies the one with "Sold" open gave a
list, of six sales with item, buyer and price, and the others none. On
made-up rows, with auctions handed in by the test, what was tried of the
two places, the tabs and the `id` came out as Behaviour has it. Not
tried: a half-read row, a second listener, a failed payment, Chrome.

affects: fake-whatnot, fake-from-capture, page-lineup, page-auction, show-log, try-run-next
