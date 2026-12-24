---
module: page-sales
state: designed
kind: page-reader
phase: 3
order: 4
depends: [types, lifecycle, page-health, fake-whatnot, fake-from-capture]
files: [src/page-sales/**, e2e/page-sales/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/page-sales/ && pnpm -s e2e e2e/page-sales/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-sales", size: S, state: landed}
  - {id: 2, kind: build, title: "each sale, once, with who and what", size: M, state: todo}
  - {id: 3, kind: build, title: "payments that fail, and givvies won", size: S, state: todo}
---

# page-sales: who bought what, from the page

## 1. Purpose

Reads from Whatnot's page each sale as it is made: the buyer, the item and its number, the price, and its kind, an auction won, a buy-now, an offer taken or a givvy. It also tells when Whatnot shows that a payment has not gone through. It reads only, and keeps nothing. `page-auction` tells what is on sale now; this tells what was sold.

## 2. Behaviour

A library in the page's script, which others call: `show-log` and
`live-labels`. It has no words of its own, keeps nothing past the
page, changes nothing in Whatnot's page, and sends nothing.

**The place** is one, `sales`: the element of Whatnot's page whose
children are the sales of this show. That there is such a list is
what the design takes; no builder has seen it (L5), and the first
open question asks. The reader knows it by what a saved copy keeps,
a role, a label, names and nesting, never a class name (L1): slice 2
writes the finder from `fakes/captured/outline.txt` (line 7). It sets
a need for the part `sales` with
[page-health](page-health.md#2-behaviour), which looks for the place,
and says when it is lost and when it is back.

**A row** is a child of that element:

| A row | Is |
|---|---|
| of a shape that slice 2 lists as no sale, as a heading | passed over |
| any other | a sale, with each word that can be read, and `null` for each that cannot |

A list in which rows stand, and none of them gives a buyer or an
item, is not one the reader knows: the finder does not take it. When
a list that was found becomes such a one, the reader asks `whole`,
which finds the place lost.

**A sale** is plain data ([types.md](types.md#2-behaviour)):

| Word | Is | `null` when |
|---|---|---|
| `id` | the sale's lasting identity, below | never |
| `buyer` | the buyer's name, as the row has it | it is not there once, or is empty |
| `item` | the item's name, as the row has it | the same |
| `number` | the item's own number, where the row has it at a spot of its own. One inside the name stays in the name | the row has none, or it cannot be read |
| `price` | the figure: the one word of the text that holds a digit, with its currency's sign, as Whatnot writes it: `Sold for $17` is `$17` | a givvy has none; or there is no such word, or two |
| `kind` | `auction`, `buy-now`, `offer` or `givvy`, by Whatnot's own word for it in the row, from a closed list in this module, or by the row's shape where the outline tells the kinds apart | the word is not on the list, and the shape does not say |
| `failed` | whether the row shows that the payment failed. `false` says only that no failure shows, never that the sale is paid: a payment that Whatnot shows as still waiting is `false`. Slice 3 adds it | the row says something of the payment that is not on this module's list |

A name is the characters of its texts, with the white space at the
ends gone and each run of it one space; a picture gives none. Nothing
is filled in from elsewhere: not from the chat's line about a winner,
nor from the auction that just ended (D16).

**What it tells.** `read` hands a listener:

| When | `hear` is told |
|---|---|
| within `read`, or once the list is first found; up to a second later while a row is half there | `stood`: every sale that stands, the oldest first. With none, an empty list |
| sales come | `came`: the new ones of one word of the page, the oldest first |
| a word of a sale that was told is another one now, as `failed` | `changed`: those sales, whole, each under the `id` it had |
| the same rows are put in anew; a row leaves; the list is not found | nothing |

- **Once** is for as long as somebody listens on this page. After a
  reload, and in a second tab, `stood` holds the same sales under the
  same `id`s, and the listener knows by them what it has dealt with.
- When a lost list is found again, what came in between is told as
  `came`, and what stood before is not told again.
- **A row that is half there waits.** Where the buyer or the item
  cannot be read, or the price of what is not a givvy, or the order
  number in a list whose rows show one, the row is told once it can
  be, or as it stands after one second. While such a row stands at the
  first reading, `stood` waits with it, so that an old sale is never
  told as `came`. A label is then not printed with a gap that the
  next moment fills, and no sale is held back. What becomes readable later is a `changed`.

**The identity.** `id` is a text to compare and to keep. Nothing is
read out of it, and it may hold the buyer's name: whoever keeps it
treats it as a name (D3, D17).

- Where a row shows a number that Whatnot gave the sale itself, as an
  order number, `id` is that number. An item's number is not one: an
  item may sell twice.
- Where it shows none, `id` is made of the buyer, the item, its
  number, the price, and which one it is among the sales with those
  same words, counted from the oldest. So two equal purchases are two.
- When a sale's words change on the page, as when the seller mends an
  item's name, it is the same sale while this page is open: a row with
  words not seen before, in the element of a sale whose words stand
  nowhere any more, with the same buyer or one that could not be read.

Where there is no order number, some things cannot be known, and
are said here so that a listener can meet them:

| What happens | What comes of it |
|---|---|
| the words of a sale changed, and then the page is loaded again, or a second tab is opened | it has another `id` there: it may be logged or labelled twice |
| the same, and then a new sale comes with the old words | it has the `id` that the changed one had: a listener that kept that one takes it for a repeat |
| one of two equal sales leaves the list, and a third equal one comes | the third is taken for the one that left, and is not told. After a reload it is told under that one's `id`, and taken for a repeat |
| the list no longer holds the show's first sales | the count of equals is off after a reload. The third open question asks |

**One reading serves every listener.** It starts with the first and
stops with the last: no line in `shell`'s list. A listener set later
is told `stood` at once, with the `id`s that the others have. One
that throws keeps no other from hearing: its error is handed to the
browser as an uncaught one of the script's own world.

**It ends** for a listener when that listener's life does, or at the
function that `read` gave back. On a life that is over, `read` sets
nothing.

**What it leaves to others.**

- Which show a sale is of: an `id` is the sale's within its show, and
  the show is `log-store`'s to tell apart. That a sale is kept and
  printed once over a reload and two tabs is `log-store`'s and
  `live-labels`', by the `id`.
- What to do with the sales of `stood`, as when labels are turned on
  in mid-show; with a sale that has a `null`; and with a payment that
  failed after its label was printed: the listener's.
- The time of day of a sale: `show-log`'s, as it hears it. What is on
  sale, and how the last auction ended: `page-auction`.
- How many were bought in one buy-now, a sale that is cancelled, and
  a list of which Whatnot draws only the part in sight:
  `docs/QUEUE.md`.
- A list inside a frame or a shadow root, and a page where two
  elements fit: nothing is built on a guess (line 7), and it is a
  design's to mend.

## 3. Interface

Its face is `src/page-sales/index.ts`, which the next slice writes,
and the build links each name here to its source.

```ts
function read(life: Life, hear: (event: Sales) => void): Stop

type Sales = PageEvent<'stood' | 'came' | 'changed', { sales: readonly Sale[] }>
type Sale = {
  id: string
  buyer: string | null
  item: string | null
  number: string | null
  price: string | null
  kind: 'auction' | 'buy-now' | 'offer' | 'givvy' | null
  failed: boolean | null      // slice 3 adds it
}
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  A caller hands `read` the life that `shell` started it with, or a
  part of it.
- **What it asks of `page-health`:** a new part, `sales`, after
  `auction` in that module's list. Slice 2 adds it there with its
  words, as [its Interface](page-health.md#3-interface) says a part is
  added, and ends its entry `affects: page-health`.
- **What it asks of the two that make the test page,** before slice 2
  can start. Of `fake-from-capture`: a place whose children are the
  sales, and a piece for each make of row that the copies show, with
  its words. Of `fake-whatnot`: that list on the live screen, as a
  part that `remove`, `remake` and `restore` take, a show with a sale
  of each kind, two equal purchases, a payment that fails
  and one put right, and a sale that stands again after a reload.
- It grows by a field of `Sale`, which changes nothing for who does
  not read it. A new kind is a design's: each `switch` has to meet it.
- A unit test of a module that hears the sales gives a stand-in for
  `read`, which hands it events of the test's own, a sale with a
  `null` in each word among them.

## Presentation

A person reads no word of this module's own. While the sales are off
they read `page-health`'s line, in `screen`'s notice, in the words
that the owner settled in [its doc](page-health.md#presentation),
with this part's name in them. These are all the lines there are:

| When | The line |
|---|---|
| the sales alone are off | `Off: the sales. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it.` |
| with another part | `Off: the auction, the sales. The helper cannot find what it needs for them on Whatnot's page. Use Whatnot's own screen for them.` |

The fifth open question asks whether the name is right. That a single
sale could not be read whole is a `null`, and what a person then reads
is `live-labels`' and `show-log`'s to word.

## 4. Acceptance

Lines 1 to 6 are proved by unit tests in `src/page-sales/`, in jsdom
under Vitest's fake clock, on the real `lifecycle` and `page-health`,
on pages that the tests make with rows in the shapes that the outline
shows. Where a line says so, it is proved too end to end in
`e2e/page-sales/`: in Playwright's own Chromium with no extension
loaded, behind `nowhere`, with the project's own make handed to the
fake, and `read` called from a bundle of the test's own in a world of
its own, as [page-video's](page-video.md#4-acceptance) does. Slice 2
does lines 1, 2 and 4 to 7, slice 3 line 3 and what the lines say of
givvies. The build names each test's file.

1. Each sale of a fake show is given out once, with buyer, item, price and kind. With three sales standing, `hear` is called within `read`, once: `stood`, the oldest first, each with its words as Behaviour's table has them; with none, `stood` with an empty list. With one of the three half there, `stood` comes a second of the clock later, or a turn after the row is filled, with all three, and none is told as `came`. A turn after a row comes, `came` with that sale; after three in one turn, one `came` with the three, the oldest first. After the same rows are put in anew in one turn, and after every row's words move one element on and a new sale takes the first, only the new sale is told. A row of a shape listed as no sale is in no event. A buyer that would be markup comes as its own characters. A listener set later is told `stood` with the `id`s that the first was given. What `hear` is handed comes back the same from a structured clone. End to end: through a fake show with an auction won, a buy-now, an offer taken and a givvy, each is told once, with the show's own words and its kind, and the fake was asked for no page. Proved by a test of each.
2. Each sale has a lasting identity, the same after a reload and in a second tab, by which another module knows it again. Two equal purchases stay two. Two sales with the same buyer, item, number and price are two, with two `id`s, whether they come in one turn or in two. A reading begun anew on the same rows, as by another script, gives each the `id` it had, where no words changed in between. Where rows show an order number, `id` is the same with the first rows gone from the list and with an item's name changed, and a row whose number comes a turn after the row is told once, under the number. Where they show none: after an item's name changes in a row, `changed` has the new name under the old `id`; the rows put in anew after that tell nothing; and a new sale with the old words comes under an `id` of its own. The build proves the two sentences on order numbers, or the one on rows with none, by what line 7 finds. End to end: after a reload in mid-show, and in a second tab moved to the same time, `stood` holds the same `id`s in the same order, the two equal purchases among them. Proved by a test of each.
3. A payment that fails, and one that is put right, is told for the sale it belongs to. A turn after a row shows a failed payment, `hear` is told `changed`, once, with that sale alone, its `id` and `failed` true; after the row no longer shows it, or shows Whatnot's word for one put right, `changed` with `failed` false. Of two equal sales it is told for the one whose row shows it. A sale that stands with a failed payment is in `stood` with `failed` true, and one that comes so in `came`. With Whatnot's word for a payment still waiting, `failed` is `false`; with a word on payment that is not on the list, `null`. End to end: a payment of the fake show fails and is put right, and is told so for its sale, and after a reload between the two it stands as failed. Proved by a test of each.
4. What it cannot read of a sale it leaves out and says so: it never guesses a name (D16). With a buyer, an item or a price that is missing, empty, or there twice, that word is `null` and the others are given; so with a kind whose word is not on the list; and a row of a shape not known is a sale with each word `null`. With the winner's name in the chat and in the auction's place, a row without a buyer still gives `null`. A row that comes without its buyer is told to nobody for one second of the clock, and then once, as it stands; where the name comes within that second, `hear` is told the sale once, whole, a turn after; where it comes later, `changed`, under the same `id`. The same for a row without its item, and for one without its price. A givvy without a price does not wait. Proved by a test of each.
5. When the list cannot be found or read, it says so through `page-health`. With no element that fits, with two, and with rows of which none gives a buyer or an item: `hear` is not called, `whole` says no for `sales`, and at five seconds of the clock `health` hears `sales` off, with its line as Presentation has it, word for word. When a list that was found becomes one of these, nothing more is told of it. Put back as another element with one sale more, within a second of the clock `hear` is told `came` with that one, and nothing of the others. End to end: after the fake's `remove` of the list, and after its `remake`, `whole` says no, and the next sale is told to nobody; after `restore` that sale comes, once; after `rename` the next one is told. Proved by a test of each.
6. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though sales come, nor for a row that was waiting. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `sales`, and the module has no observer and no timer set, and a listener set after that is told `stood`. On a life that is over `read` sets nothing and calls nothing. Where one listener throws, the other is told the same, the next sale still comes to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of found, read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each.
7. It reads the sales of Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt` and `make.json`, and its entry under Built says by what it knows `sales`, where in a row each word stands, whether a row shows an order number, which end of the list is the newest, by what each kind is known, and which shapes are no sale. It builds where the make has the place and a row of a sale, the buyer, the item and the price each stand at a spot of their own, and the answers to the open questions do not speak against it. A kind that no copy and no answer shows gives `null` until one does. Otherwise it builds nothing and reports the slice blocked: what to read is then a design's to say. Slice 3 does the same for a row whose payment failed and for a givvy's. That it is so on a real show is the owner's try that ends phase 3, and beside NotBot the one that ends phase 4. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-23, and each can be undone later. What Whatnot shows, where
and in which words, is not among them: that is the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| The sales are read from a list of them on Whatnot's page, and from nowhere else. Taken, for review. | A list still holds a sale after a reload, and is where a failed payment can be seen to belong to one. NotBot picks up all four kinds, and prints a label when a payment fails (its help pages, read as search excerpts), so Whatnot tells a seller's browser of them; whether the page shows them the owner has to say. | The chat's notice of a winner: gone when the chat scrolls, no kind, no payment. The end of an auction, by `page-auction`: no buy-now, no offer. The Seller API's orders: it needs a token, comes in phase 5, and is kept in `docs/QUEUE.md` for what the page lacks. |
| `id` is Whatnot's order number where a row shows one, and else is made of the row's own words with a count of equals. Taken, for review. | It has to be the same in a second tab and after a reload with nothing kept here, so it can only come from the page. Tried: a second tab gave the same `id`s for the same rows, equal ones among them. An order number, where there is one, takes away each weakness of the count. | A number counted as sales come, as a line of chat has: another after each reload. The place in the list: it moves for all once one leaves. An id in an attribute: a copy keeps none, so nobody has seen one (D12). |
| A sale whose words changed keeps its `id` while the page is open. Taken, for review. | Sellers mend names in mid-show, and the label would print twice. Tried: a changed name was one `changed`; without a note of the old words, the list drawn anew gave that sale a second time, so the note is part of the rule. | Every new set of words a new sale. The element alone: Whatnot may use a row's element for another sale. |
| In doubt a sale is told twice and not left out, but for the cases under "The identity" where two rows had the same words to the letter. Taken, for review. | A label too many is thrown away; a sale with no label is what the owner must never meet unseen ([live-labels.md](live-labels.md)). In those cases nothing on the page tells the two apart, and they are rare: the same buyer, item and price, and a sale that left or was renamed. An order number ends them. | Counting up again whenever an equal one comes back: every redraw in two steps gives sales twice. |
| What cannot be read is `null`, in a sale that is still told. Taken, for review. | The seller learns that something was sold and looks at Whatnot's screen (D10). | The whole list off at one row, as [page-lineup.md](page-lineup.md) does: there a gap starts the wrong auction, here it would stop every label. The sale left out: unseen. |
| A half-read row waits one second, and `stood` with it. Taken, for review. | A page may put a row in and fill it a moment later (tried: filled 50 ms later it was told once, whole). `live-labels` has three seconds for a label. | No wait: a label with no name on it. Waiting until it is whole: a sale that nobody hears of. `stood` without that row: at each reload an old sale would come as a new one. |
| `failed` is true, false or not known, and says nothing of "paid". Taken, for review. | It is all the label needs, and Whatnot gives buyers until the show's end to put a payment right (its help pages, read as search excerpts): "paid" would be a promise that the page may not make. | A list of states, as pending and paid: each a word of Whatnot's that nobody has seen. |
| The list has a part of its own in `page-health`, `sales`. Taken, for review. | It is another place than the auction's, and a break in it must be said by its own name (L1): labels stop, and nothing else shows it. | The part `auction`: "Run next" would halt over a list that it does not need. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, for review. | As the readers before it have it. The fake has no list of sales yet, so both are marked to be looked over, and the build waits for them. | Unit tests alone: the shapes proved against the tests' own copy of them. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D10 and D16 for saying
  what cannot be told, D12 for what a copy keeps, D3, D17, D20 and
  D22 for buyers' names, D15 for a name as plain text.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5, L7.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a `page-*` module may use, and how it treats text.
- [page-health.md](page-health.md): `need`, `whole`, `health`, how a
  part is added, and Presentation's line;
  [parts.ts](../../src/page-health/parts.ts) is where slice 2 adds it.
  [lifecycle.md](lifecycle.md): a life, `watch`, `after`.
  [types.md](types.md): the shape of an event.
- [page-lineup.md](page-lineup.md): the reader to take the pattern
  from, a list whose rows Whatnot may reuse.
  [page-auction.md](page-auction.md): "How it reads a word" for the
  figure of a price. [page-video.md](page-video.md): the pattern of an
  end-to-end test with no extension.
- [fake-from-capture.md](fake-from-capture.md): "The outline", which
  slice 2 reads before it builds, and "The map".
  [fake-whatnot.md](fake-whatnot.md): a show, `remove`, `remake`,
  `restore` and `rename`, a make, `nowhere`.
- [live-labels.md](live-labels.md), [show-log.md](show-log.md): who
  hears it. [log-store.md](log-store.md), [buyers.md](buyers.md): who
  is handed a sale after that, and knows it by its `id`.
- [labels-note.md](../sources/labels-note.md): the owner's own words
  on what a label is for.
- [eslint.config.js](../../eslint.config.js): what a `page-*` module
  may name.
- `src/page-sales/index.ts`: the face, once the next slice has
  written it.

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

**1, the design of page-sales (2026-12-23).** Every section written,
from the owner's words on labels, the designs of `page-health`,
`lifecycle`, `types`, `page-lineup`, `page-auction`, `page-chat` and
the two that make the test page, and the stubs of those that hear it.
No copy is in `captures/` yet, so nothing of Whatnot's sales was seen:
the finder, the spots and the words are the build's, from the outline
and the owner's answers (line 7). No code landed. The rules were first
tried outside the repository, in Chromium 159, by a throwaway reader
on the real `page-health` and `lifecycle`, on made-up rows, with the
part `auction` in place of `sales`. Each kind, two equal sales, three
in one turn, a payment failed and mended on the older of two equals, a
changed name, a list drawn anew, rows reused, a row filled late, a
list lost for two seconds, and a second tab came out as Behaviour has
them, and so did the one case in which a sale is missed. Rows none of
which could be read gave the line after five seconds. On a page of
40,000 elements, 1,000 standing sales were read in 6 ms, and each of
200 more took 4.4 ms. Not tried: the fake's page, a make, a listener
that throws, an item's own number, and what the review added: that
`stood` waits, and an order number that comes late.
Two searches of the web found no page that says what Whatnot's live
screen shows a seller of their sales. Acceptance went from four draft
lines to seven: the four are lines 1 to 4, made observable, and lines
5 to 7 hold what the design added. `depends` gained `fake-whatnot` and
`fake-from-capture`, and the done-check the end-to-end tests.

affects: fake-whatnot, fake-from-capture
