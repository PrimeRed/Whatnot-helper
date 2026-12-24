---
module: try-run-next
state: approved
approved: 2026-12-23
kind: walkthrough
phase: 3
order: 13
depends: [shell, fake-whatnot, fake-from-capture, screen, action-guard, page-lineup, page-auction, page-sales, page-run, run-sheet, status-block, stop-all, page-post, chat-box, log-store, show-log]
files: [e2e/try-run-next/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-run-next/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-run-next", size: S, state: landed}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-run-next: the third phase, walked through

## 1. Purpose

One test that runs products on a fake show as a seller would, with the log on and a word in the chat. With it goes the owner's own try on a show, which ends phase 3 and with it the first version.

## 2. Behaviour

One end-to-end test, and one try by hand that no test can stand in
for (L5). No part of the built helper is this module's, and it shows a
person nothing of its own: every word that the test or the owner reads
is another module's, asked of the owner in that module's doc.

**The walkthrough** is one test on the built helper, through
`shell`'s `loaded`, in a window 1920 by 950. The fake draws the
project's own make and plays its standard show into it. Here the
parts of phase 3 first work together on that page: one press goes from
the sheet through the guard to Whatnot's form, and what comes of it
shows in the block and lands in the log. The test moves no clock but
the fake's, and waits for nothing but what the page, the fake or the
log then has. `A`, `B` and `C` are the three products of `standard`, in
its order.

| Show's time | Step, as a seller will | What the test then finds |
|---|---|---|
| 0:00 | Opens the show's page | the helper's screen, with `A` as next, and nothing on sale |
| | Turns the show log on | |
| | Sets the settings in the sheet: a starting bid of 3, 60 seconds, late bids back to 7, Sudden Death off | |
| 0:19 | Presses "Run next", once | one start in the fake: `A`, from the first place, with those four settings. The block shows `A` and `$3`. `A` stands as next still, since it may run again |
| | Presses it again while `A` runs | nothing: no start more, by the end of the test |
| 0:40 | Types a line, Enter, and a second line straight on, Enter | the fake has the two lines, in order, each once |
| | Goes to Whatnot's own screen, and back | there both lines in the chat, each in sight once. Back on the helper's, the block with `A` and the price that stands, `$10` |
| 1:19 | Lets `A` sell | the block shows `A` and `$17`. `A` has left the line-up, and `B` is next |
| 1:30 | Presses "Run next 3" | a second start: `B`, from the first place now, with the same four settings, which nobody set again. The block shows `B`, which stands as next still |
| | Presses "Stop everything" while `B` runs | the button under "Run next" reads again as it did before the row. `B` runs on |
| 2:30 | Lets `B` end, with no bid | the block has no price. `B` is next again, as nobody bid on it, and nothing more was started |
| | Opens `Past shows` | one show, with the show's title |
| | Reads that show's lines there | the chat, the two items and the one sale, as line 6 has them |
| | Counts what was asked for | two starts and two lines in all; no page of the fake's after the first; no other host |

**The times** are chosen so that the standard show serves. The test
starts `A` a second before the show would, and at 60 seconds it runs
over the show's own second start, which the fake then leaves out. The
three bids at 0:24, 0:33 and 0:44 are made on the test's auction, so
it sells, and there is none left for `B`. Three of the settings differ
from what the fake's form opens with. Sudden Death stays off: with it
on, the late bid's would not be handed on
([run-sheet](run-sheet.md#2-behaviour)). The test moves the clock past a
start only once the fake has it.

**The second press** is made with the mouse at the button's middle.
Playwright's own click waits for a button that says it is off, and
never makes the press (tried). What a press sets going takes a moment,
so no single look proves that nothing came of it: the fake's list of
starts, a refused one among them, is held whole at the end.

**Why two lines are sent.** The guard keeps its lane for a second after
an auction's last press, and refuses a press within it
([action-guard](action-guard.md#2-behaviour)). A test that moves the
show on at once would run into that where no seller does, and may wait
for no fixed time (D19). Two posts are 2 seconds apart by the guard's
own rule: once the second line has landed, the second of `A`'s start is
over.

**That the row has ended** is read off its button, whose words the
test takes from the page before the row and compares after the stop. It
knows no word of them. That nothing starts later either would take the
row's ten real seconds: `stop-all` proves the stop, and that the same
row goes on without it ([its line 1](stop-all.md#4-acceptance)). `B` as
next once it ended says it too: a row that went on would pass over it
and show `C` ([run-sheet](run-sheet.md#2-behaviour), "What is next").

**What it does not walk through.** A row that goes on to its next
product, a reload or a restart in mid-show, a part that goes off, a
start or a line that fails, saving or deleting a show, a second tab, and
Whatnot's tab "Sold", where alone a sale that was no auction shows:
each is proved in its module's own tests. A way to the show from
another page of Whatnot's: `try-quiet-chat`'s.

**The owner's try** is line 7: the first time that the helper presses
a button on the real Whatnot, by the owner's own hand, in the owner's
own Chrome, once phase 3 is built. No test and no session reaches the
real Whatnot for it (L5). A conversation tells the owner the steps in
plain words, from this table, with each button's word as its module's
doc then has it. The open question asks whether it is the try the owner
wants.

| Step | The owner | And then sees |
|---|---|---|
| 1 | gets the newer helper into Chrome, the way [try-capture](try-capture.md#7-open-questions) settled | Chrome lists `Whatnot-helper` |
| 2 | starts a private show with nobody else in it, with four products or more lined up under the tab "Auction" and OBS sending the picture, and loads its page again | the helper's screen, with the first product as next, nothing on sale, and no red line across the top |
| 3 | presses `Show log: off`, reads what opens, and presses `Turn on` | `Show log: on`, in green |
| 4 | presses `Change settings`, fills in a starting bid, picks 30 seconds, and closes them | the settings in one line over the button |
| 5 | presses `Run next`, once, then looks at Whatnot's own screen and comes back | that product on sale on both, the same time and price on both, and on Whatnot's the settings of step 4 |
| 6 | lets it end | `Not sold`, and the same product as next again: nobody bid, so it stays on top of the list, as the owner chose ([run-sheet](run-sheet.md#7-open-questions), the last question) |
| 7 | types a line under the chat and presses Enter | the box empties, and the line stands in the chat, once; on Whatnot's own screen too |
| 8 | presses `Run next 3`, waits until its second product runs, and presses `Stop everything` | the row began with the product of step 5 and went on to the one after it. That one's auction goes on to its end, and a minute later nothing more has started |
| 9 | opens the tab "Sold" on Whatnot's own screen, looks at the helper's, and opens "Auction" again | with "Sold" open no product and `Run next` off, with the words that say to open "Auction", and no red line. Then all as before |
| 10 | loads the page again | the settings as they were, the log on, and nothing starts by itself |
| 11 | presses `Past shows`, then `Save as a file`, and opens the file | the private show, each line of the chat once, and an item for each auction that ran: the first product twice, since it ran twice. If they wish, they delete it there |
| 12 | on a real show, with the log on, runs the show from the helper's screen: each product with `Run next`, a line to a viewer now and then, and `Run next 3` once, when three watches lie ready. One that nobody bid on they run again, or move down or take out on Whatnot's own screen | each press started the product shown as next, once, with the settings that stand there. The time and the price, read at a glance from where they sit |
| 13 | when nothing more is to be sold, opens "Sold" on Whatnot's own screen for some seconds, then ends the show there (D10), and opens `Past shows` | the show, with its title |
| 14 | saves it as a file, and sets the sales in it beside Whatnot's own list of the show's orders | the same number of sales, and the same buyers, items and prices |
| 15 | tells a conversation what they saw | the try written down, as line 7 has it |

**Why "Sold" is opened.** An auction's sale reaches the log as it is
made. A buy-now, an offer and a givvy reach it only while that tab is
open ([page-sales](page-sales.md#2-behaviour)), so without step 13 the
log would lack them with nothing wrong. There the file's `How` is empty:
Whatnot does not say which kind a sale is. Step 9 is the first look at
that tab with nothing sold, which no copy shows.

**Where the try stops, and what to watch for.** Should Whatnot's own
screen show another product on sale than the one that was next, or one
with other settings, the owner presses
neither run button again and goes on with the show on Whatnot's own
screen: a real auction cannot be taken back. All else they note and go
on. The owner tells a conversation, which writes each fault under
Defects in `docs/QUEUE.md`, and each thing to weigh under its ideas.
The project is public: no viewer's name, no word of a viewer's and
nothing out of a saved log is written into it (D3), and the file itself
is handed to nobody. Where the helper's band says that it cannot find
something, the owner also presses Capture once (D12).

| The owner sees | It means | The owner says |
|---|---|---|
| another product started than the one shown as next. Or, but for a `Run next 3`, which passes over what did not sell, another shown as next than the first of their list | the line-up was read wrong: Whatnot draws only the rows in sight, or the list was searched, filtered or put in another order ([page-lineup](page-lineup.md#2-behaviour)) | how long the list was, whether it was scrolled, and what was typed or pressed above it |
| other settings on Whatnot's page than those in the sheet | Whatnot's form took a value and dropped it later | which one, and both values |
| a line that begins `Not started:`, with nothing wrong that they can see | `page-run` could not go Whatnot's way to the end | the line, and what Whatnot's own screen then showed |
| the line that an auction started, but not one of that product, though the right one runs | the item on sale bears another name than in the list, beyond the number that Whatnot puts after it ([page-auction](page-auction.md#2-behaviour)). The right product runs, so this is no reason to stop | how one product reads in both places |
| the line that it may have started, though it runs | `page-auction` did not see the auction within ten seconds of the press | what stood in the block just then, and whether it was so at each start |
| a red line `Off:` that names the line-up, starting an auction or posting | that part has not found its place. With no product left, that may be all | when it came, and when it went |
| `Off: the sales`, with "Sold" open | with nothing sold yet, Whatnot shows something else there than an empty list ([page-sales' line 7](page-sales.md#4-acceptance)) | what stood there, and whether anything had sold |
| `Off: the auction`, with `Run next` off, above all before a show's first auction, at a bid or at a sale | Whatnot shows something in the auction's place then that no copy has, or writes the bidder another way ([page-auction](page-auction.md#4-acceptance), lines 7 and 9) | what stood there, but for a viewer's name, and when it went |
| `Not sold` where they would sooner read `Nothing on sale` | it stands for as long as Whatnot leaves the item there ([status-block](status-block.md#5-decisions)) | after how long it should go |
| a time or a price that stands still, or is not Whatnot's own, above all after a late bid | `page-auction` does not know that moment of the page | what Whatnot showed just then |
| a figure that takes more than a glance | the block is too small, or in the wrong spot | from how far, and which one |
| the words still in the box, and that the line may have been sent, though it stands in the chat | the line was not known again: an emoji drawn as a picture, or a word that Whatnot changed ([page-post](page-post.md#2-behaviour)) | what kind of line it was |
| their own line sent and nowhere in sight | the helper's chat was scrolled back | whether it should go to the newest then |
| ten seconds in a row that are too long, or too short | the pause is wrong for their table | how many it should be |
| something in OBS that happens at F8, or `Stop everything` not found without looking | the key, or the place, is wrong | which |
| a sale that is missing from the file, twice in it, or with a wrong buyer or price | `page-sales` or the log missed it. With each auction there twice, Whatnot writes it another way under "Sold" than in the auction ([page-sales](page-sales.md#5-decisions)) | how many of how many, of which kind, an auction, a buy-now, an offer or a givvy, and whether it was made after "Sold" was last open |
| a chat line twice, or a gap where nothing went wrong | the chat was matched wrong after a reload | whether they had loaded the page again |
| strange signs, or all in one column, as the file opens | the program reads the table another way | which program, and in which language |
| Whatnot's page slow or stuck | the helper is in its way (D10). The owner switches it off in Chrome's list and loads the page again | what was slow, and what ran just then |

A fault is put right by a change to the helper, and the try goes on
from step 1 with the mended one.

**What it leaves to others.**

- Every word, every control, and how each part works by itself: its
  module.
- The sales set beside NotBot's: the try that ends phase 4
  ([try-labels.md](try-labels.md)).

## 3. Interface

It has no face: nothing imports it, and it adds nothing to the
built helper. It is one file,
`e2e/try-run-next/walkthrough.spec.ts`, with one test, which slice 2
writes. What it uses of others, each by its path:

```ts
loaded({ make })                                    // e2e/shell/loaded.ts
addresses, standard                                 // fakes/whatnot/index.ts; and of its Tab: to, starts, posts
make.json                                           // fakes/captured/: the project's own make, read as data
helperScreen(page), theSwitch(page)                 // e2e/screen/hands.ts
nextProduct(page), runNext(page), runThree(page)    // e2e/run-sheet/hands.ts
changeSettings(page, settings): Promise<void>       // e2e/run-sheet/hands.ts
itemOnSale(page), priceNow(page)                    // e2e/status-block/hands.ts
stopEverything(page)                                // e2e/stop-all/hands.ts
chatField(page)                                     // e2e/chat-box/hands.ts
turnLogOn(page), openPastShows(page), shows(pastShows)   // e2e/show-log/hands.ts
```

- All stand in their modules' designs under these names. A
  hand gives a locator of Playwright's, or does one thing a seller
  does, and holds its module's words.
- `settings` is `page-run`'s `Settings`, and each value one that a field
  of the sheet takes: the two times are picked from Whatnot's own, which
  have both 60 seconds and 7.
- **The log's lines** it reads as a page of the helper's own may: in
  the tab that `openPastShows` gave it sends the two asks of
  [log-store](log-store.md#2-behaviour), `log-store.shows` and
  `log-store.lines`. No hand and no word is needed for that.
- The notice that names `A`'s winner is no happening of `standard`: the
  test takes it as [try-quiet-chat](try-quiet-chat.md#3-interface) does.
  A price is the fake's own wording, as `$17`.
- The owner's try has no interface but the steps above.

## 4. Acceptance

Lines 1 to 6 are slice 2's: proved together by the one test, on the
built helper in Playwright's own Chromium. `depends` holds that slice
back until every module it names is built, so all that Interface lists
is then there: where a name is not, a helper reports the slice blocked.
The make has then a piece for nothing on sale too, slice 6's of
[fake-from-capture](fake-from-capture.md#2-behaviour), without which
"Run next" would be off at 0:19. One thing may be missing with all of
them built: [page-auction](page-auction.md#4-acceptance) lands also
where a later make has no title. Line 6's one show is then known by its
code, as `log-store.shows` gives it.
Line 7 is the owner's, after phase 3 is built, and no slice's: with it
the phase ends ([PLAN.md](../PLAN.md#phases)).

1. "Run next" starts the top product with the last-used settings, in one press. With the four settings put in by `changeSettings`, and `nextProduct` reading `A`, one real click on `runNext` at 0:19 leaves one start in the fake's `starts`: item `A`, place 0, a bid of 3, 60 seconds, 7 for a late bid, Sudden Death off, begun at 0:19. The start of line 4 has the same four settings, with nothing set in between. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
2. A second press while it runs does nothing. With `A` seen on sale, a press of the mouse at the middle of `runNext` starts nothing: at the end of the test, at 2:30 of the show and after all else, `starts` holds the starts of lines 1 and 4 and no other, a refused one neither. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
3. The status block shows it, and the next product moves up when it sells. Before the first press both hands of the block find nothing. While `A` runs `itemOnSale` reads `A`, and `priceNow` `$3` at first and `$10` at 0:40, there too after one press of the switch and one back; and `nextProduct` reads `A` throughout. At 1:19, when it has sold, the two read `A` and `$17`, and `nextProduct` reads `B`, the first in Whatnot's line-up now: line 4's start has it at place 0. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
4. "Run next 3" is stopped by "Stop everything". One real click on `runThree` at 1:30 leaves a second start in `starts`, of `B`; the block shows `B`, `nextProduct` reads `B`, and the words on `runThree` are others than before the click. After one real click on `stopEverything` they are those from before, while the block still shows `B`: its auction goes on. At 2:30, when it has ended, `priceNow` finds nothing, `nextProduct` reads `B`, which a row that went on would have passed over, and `starts` still holds two. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
5. A line typed in the helper's chat box shows in Whatnot's chat. With `A` on sale, two lines of the test's own, which no text of the show is like, are typed by keys into `chatField` and sent with Enter, the second straight after the first has gone from the box. The fake's `posts` holds the two, in order, each once and each with the time it came, 0:40; the box is empty. On Whatnot's own screen, one press of the switch away, each stands in sight once. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
6. With the show log on, the chat, the item and the sale are in it afterwards. The log is turned on by `turnLogOn` at the show's start. After 2:30 `openPastShows` gives a tab in which `shows` finds one show, with `standard`'s title in it. Its lines, read there: those of the chat are the show's messages, joins and notices to the end, in order, each once, with its name and its words to the letter, `A`'s winner's notice and the two lines of line 5 as the seller's among them, each where it came; those of an item are two, `A` and then `B`; that of a sale is one, `A` for `$17`, by `auction`, with the bidder who won it, and it stands between the two; and there is no `gap`. From the first step to the last the fake was asked for no page after the first, and its `refused` is empty. Proved by `e2e/try-run-next/walkthrough.spec.ts`.
7. By hand, the owner: the same on a real show. The owner has done the steps of "The owner's try" with the built phase 3 in their own Chrome. On a real show "Run next" started the product shown as next, in one press and with the settings shown; the block showed Whatnot's own time and price; a line typed in the helper's box stood in Whatnot's chat; and the log had the show's sales. "Stop everything" ended a row, on the show that the open question settles. A conversation has written the day and what the owner saw as an entry under Built here, and each fault as a line under Defects in `docs/QUEUE.md`, with no viewer's name and no viewer's word in either. By hand.

## 5. Decisions

Each was taken by a helper, on 2026-12-23 by the one that designed the
module, the last two on 2026-12-24 by one that looked it over, and each
can be undone later. What the owner does in the try is not among them,
but for those two: that is the open question.

| Decision | Why | What else was considered |
|---|---|---|
| It runs on the project's own make with the standard show, and starts `A` a second before the show would. Taken, for review. | The readers and the acting parts are written from the owner's copies, and nothing holds them to the hand-made page. The show's three bids then sell what the test started, and its hard lines are in the log. | A show of its own, with no auction but the test's: the hard lines written again. The show's own auctions: nobody pressed for them. |
| The settings are put in through the sheet once, and hold for both starts. `run-sheet` is asked for a hand. Taken, for review. | "Last-used" is then seen: the second start has them with nothing set again. The words of four fields and a button stay in one place. | The item put into `store` before the page opens: no seller does that, and the test would know another module's stored shape. No settings set, all as listed: nothing shows that they were handed on. |
| The next product is held to move up at the sale, in the sheet and in Whatnot's line-up. Taken, for review; put right on 2026-12-24. | So the draft line has it, and so [run-sheet](run-sheet.md#2-behaviour) shows it since the owner's answers: what is on sale may run again, so it stays as next until it leaves the list. | The product after it as next from the start on, as `run-sheet` was first designed. |
| The stop is read off the button's words, compared with themselves. Taken, for review. | It tells a row that is over from one in its pause, at once and with no word of `run-sheet`'s in the test. | Waiting ten real seconds: a wait for a fixed time (D19). Pressing the button once more and seeing a start: it would need the guard's second to be over again. |
| Two lines are sent, one straight after the other. Taken, for review. | It is what a seller does, and it gets the test past the guard's second with no wait. | A wait of a second. Pressing again until it works: a second press is what line 2 forbids. |
| The log is read by `log-store`'s own asks from the tab `Past shows`. Taken, for review. | Line 6 is about what is in it. The list is looked at as a seller does. | Reading the saved file: its headings are `show-log`'s words, and that module proves the file ([its line 7](show-log.md#4-acceptance)). |
| No reload in it. Taken, for review. | What outlives one, the settings, the log and the stop, is proved on the built helper by each of the three modules. The owner's try has one, on the private show. | A reload after the sale: a longer test, for what three others hold. |
| Nothing out of a log is written into the project, and the saved file is handed to nobody. Taken, for review. | A log is all viewers' names (D3), and the project is public. | A conversation that looks through the file with the owner, as it does with a saved copy: a copy holds no name. |
| `depends` gains `shell`, `screen`, `fake-whatnot` and `fake-from-capture`. Taken, for review. | It imports the hands and faces of each. | The list as it stood. |
| The owner opens "Sold" twice in the try: on the private show with nothing sold, and right before the real show ends. Taken, for review. | The sales are then all in the log as they are set beside Whatnot's orders, and what the tab shows with no sale is seen where no viewer waits. It adds a minute. | The auctions alone set beside the orders: the reading of the list would first be tried in phase 4, with labels on it. |
| On the real show the owner goes on past a product that nobody bid on by hand, on Whatnot's own screen. Taken, for review. | By their own answer "Run next" runs the top of the list again. | `Run next 3` for it, which passes over such a product: three real auctions for one step. |

## 6. Map

- [PLAN.md, Phases](../PLAN.md#phases): the line that ends phase 3.
  [PLAN.md, Decisions](../PLAN.md#decisions): D1, D3, D10, D16, D19,
  D20, D21, and D24 for what comes before the owner's try.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L3, L5.
- [try-quiet-chat.md](try-quiet-chat.md): the pattern of this doc and
  of its test. [try-capture.md](try-capture.md): how the owner gets a
  newer helper.
- [run-sheet.md](run-sheet.md): "What is next", "The last settings",
  "A row", the hands. [status-block.md](status-block.md): what the
  hands find in each state. [stop-all.md](stop-all.md),
  [chat-box.md](chat-box.md): what a press does, and the hand of each.
- [show-log.md](show-log.md): "What is handed in", the hands, `Past
  shows`. [log-store.md](log-store.md): a line's words, the asks, who
  may send them.
- [action-guard.md](action-guard.md): "A double press" and "The least
  gap", on which the test's order rests. [page-run.md](page-run.md),
  [page-post.md](page-post.md): the way of a press, and line 8 of each.
- [page-lineup.md](page-lineup.md), [page-auction.md](page-auction.md),
  [page-sales.md](page-sales.md): what each leaves to the owner's try.
- [screen.md](screen.md): the switch, and its hands.
  [shell.md](shell.md): `loaded`.
- [fake-whatnot.md](fake-whatnot.md): the standard show's table,
  "Starting an auction", "Posting a line".
  [show.ts](../../fakes/whatnot/show.ts): the show's times.
  [fake-from-capture.md](fake-from-capture.md): `make.json`.
- [eslint.config.js](../../eslint.config.js): no wait for a fixed time,
  no forced click and no `if` in a test.
- The shelf holds nothing for this module.

## 7. Open questions

### Is this the try you want for the one-tap runs? It is the first time that the helper presses buttons on the real Whatnot. First on a private show with nobody else in it, with four products lined up: you turn the show log on, set your starting bid and 30 seconds, press "Run next" once, and look on Whatnot's own screen that the right product runs with those settings. You type a line in the helper's chat box and see it in Whatnot's chat. You press "Run next 3", and "Stop everything" while its second product runs. You load the page once more, and look at the log under "Past shows". Then on a real show: you run it from the helper's screen, with "Run next" for each product, and once "Run next 3", when three watches lie ready: that starts three real auctions, one after the other, ten seconds apart. Should it ever start another product than the one shown, or with other settings, you go on with that show on Whatnot's own screen. Afterwards you save the show as a file and see whether its sales are the same as in Whatnot's own list of orders. You tell a conversation what you saw. No viewer's name and nothing out of the log is written into the project.

Decided: Yes, a private show first, then a real one, by the owner, 23
  December 2026.

- Yes, a private show first, then a real one (recommended): the
  builders have never seen Whatnot take a press of the helper's. On the
  private show a wrong one reaches nobody, and costs you some ten
  minutes.
- Yes, but with no private show: on the real show you run one cheap
  product with "Run next" first, look at Whatnot's own screen, and go on
  only if it was right. "Stop everything" is then tried there too, in
  your one "Run next 3". It is quicker, and a fault is in front of your
  viewers.
- Yes, but without setting the sales beside Whatnot's orders: less to do
  after the show. A sale that the log missed is then found only when the
  labels are built on it.
- Other: answer in your own words what you would do differently.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of try-run-next (2026-12-23).** Every section written,
from the plan's line for phase 3, the designs this one stands on, the
pattern of `try-quiet-chat`, and what those designs and `docs/QUEUE.md`
left to the owner's try. No code landed. Tried outside the repository,
in Chromium 159 with Playwright 1.63.0, on a made-up page with a dialog
in an open shadow root: Playwright's click on a button marked as off
timed out with no press made, and one of the mouse at its middle was a
real click; a line that stands both in the page and in the dialog was in
sight once when the dialog was down. Not tried: the walkthrough itself,
as most of what it stands on is not built. The seven draft lines stay
seven, each made observable. The done-check stays.

affects: run-sheet

**The look after those of `page-auction`, `page-sales`, `page-run` and
`run-sheet` (2026-12-24).** A product on sale stands as next until it
leaves the list, and one that nobody bid on is next again: the
walkthrough's table, lines 3 and 4, a decision and the try's steps 6, 8,
11 and 12 are put right by it. A sale that was no auction shows only
under "Sold": the try's steps 9 and 13, and the last two decisions. What
to watch for follows the owner's copies and answers. The seven lines
stay seven. Nothing was tried, as what it stands on is not built.
