---
module: page-run
state: approved
approved: 2026-12-24
kind: page-actor
phase: 3
order: 5
depends: [types, lifecycle, action-guard, page-health, page-lineup, page-auction, fake-whatnot, fake-from-capture]
files: [src/page-run/**, e2e/page-run/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/page-run/ && pnpm -s e2e e2e/page-run/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-run", size: S, state: landed}
  - {id: 2, kind: build, title: "starting an auction with given settings", size: M, state: todo}
  - {id: 3, kind: build, title: "seeing that Whatnot did it", size: S, state: todo}
---

# page-run: an auction started for the seller

## 1. Purpose

"multiple clicks need to be performed for basic actions". Starts one product's auction in Whatnot's page with given settings, as the seller's own clicks would, and sees that it began. It starts only what it is asked to, through `action-guard`, and never ends a show.

## 2. Behaviour

A library in the page's script, which `run-sheet` calls. It finds
Whatnot's own controls, presses them, and says how it ended. It
decides nothing: which product, which settings and whose press come
from outside. It keeps nothing past the page, sends nothing, and has
no words of its own. "Tried" in this doc means on Chromium 159, on a
page made for it, before the module was written (Built).

**The way** is Whatnot's own, by the owner's answers and two of the
saved copies, one with the menu open and one with the form (Map). Both
are a panel with a title and a cross in its head, in one spot, among
Whatnot's controls over the picture. Slice 2 finds each control by
these and `fakes/captured/outline.txt` (line 8).

| Step | It presses or fills | It goes on when |
|---|---|---|
| 1 | the **opener**, a control in the product's row: `Product Actions` | Whatnot's menu is on the page |
| 2 | the menu's line `Start Auction`, one of five | Whatnot's form is on the page |
| 3 | each setting it was given, in the form | the form shows every one as it was asked |
| 4 | the form's button `Start Auction`: the last press | the auction is seen to run |

- **A control is known by its shape and its word together:** the
  shape from the outline, the word, as its text or its label, from
  the owner. Capitals and white space count for nothing. With none
  that fits, with two, or with one that is switched off, there is no
  control. The menu's five lines are alike in shape, and one may delete
  the product: a shape alone presses the wrong one.
- The menu's line and the form's button bear one word in one shape. So
  each is looked for in its own panel alone, and the form is the one
  that holds the fields, never known by that word.
- **A press is a person's whole one:** the pointer down and up, the
  mouse down and up, and the click, sent to the control by script.
  With the click alone one common kind of menu did not open; with the
  whole it did, also beneath the helper's screen (tried). It stops
  where the control leaves the page mid-way. Chrome marks such a
  press as a script's, and nothing hides that (D16).
- It waits for each step by the page's word, never for a fixed time.
  The guard ends it after five seconds as `slow`.

**What it is asked.** A product is its place in the line-up and its
name, as [page-lineup](page-lineup.md#2-behaviour) gives them. The
settings are four, and each may be left out:

| Setting | Is |
|---|---|
| `bid` | the starting bid, in whole units of the show's money |
| `seconds` | how long the auction runs |
| `late` | to how many seconds a late bid puts the time back |
| `sudden` | Whatnot's "Sudden Death", on or off: no time is added |

In the form they stand so, and are put in from the top down:

| Setting | Its field | Is put in by | Shows as |
|---|---|---|---|
| `sudden` | `Sudden Death`, a switch | a press | its `aria-checked` |
| `bid` | `Starting Price`, a box for a number | its value, set by script | its value |
| `seconds` | `Time`, a button that reads the length, and under it a row of buttons, one for each length | a press on the button of that length. Where the row is not there, as in the copy, a press on `Time` comes first | what `Time` reads |
| `late` | `Counter-Bid Time`, a row of five buttons | a press on the button of that time | the one button drawn in other colours than the rest, which are drawn alike |

- Whatnot marks the picked button of `late` by its colours alone: in the
  copy the five are alike. So it is read by how Chrome draws them, and
  never by a class name (L1). With none that differs, or two, as while a
  colour fades, nothing is shown yet (tried).
- Both rows have a `10 sec`: a button of the one is never taken for the
  other's.
- Whatnot has the lengths and times that the second open question
  lists. Any other has no button, and ends the action as `setting`.

One left out stays as Whatnot's form has it, and so does whatever
else the form holds. One that the form shows already as asked is not
touched. Each other is put in and read back. The form has a second to
show it, as the same number however it is written: 90 seconds read
`1 min 30 sec`, and may read `90` or `1:30`. All are read back once more
right before the last press. A form that shows another value, or has no
field for it, ends the action.

**What it looks at first,** in this order, before it touches the
page. The first four it looks at again right before the last press:

| It looks whether | If not, the reason |
|---|---|
| no auction runs: `page-auction` tells `selling` | `running` |
| that can be told: `whole` says no for `auction`, or `unread` is told | `unread` |
| the line-up is there: `whole` for `lineup`; and it can be seen: `page-lineup` does not tell `null`, which it does while another tab than "Auction" is open | `off`; `away` |
| the product stands at its place in it, under its name, by `rows` | `moved`, also where no product waits |
| `whole` finds the part `run` | `off` |
| neither that menu nor that form is open already | `open` |
| the product's row has its opener | `missing` |

It reads both readers anew for each look, and brings the need of `run`
up to date before it asks for it: a start asked for in the very turn
in which the last auction ended is no `off`. Once the opener is
pressed it is needed no more, and Whatnot may take it away while its
form is open: neither it nor `run` is looked at again. The form names
no product, so the line-up alone says that it is still the right one.

The page is read in the very turn of the last press, so an auction
that began meanwhile, by the seller's hand, in another tab or on a
phone, is seen as far as Whatnot's page shows it.

**How it ends.** The answer is that it started, or a reason: one of
[the guard's](action-guard.md#2-behaviour), or one of these.

| Reason | When | Was anything started? |
|---|---|---|
| `running`, `unread`, `off`, `away`, `moved`, `open`, `missing` | as above | no |
| `setting`, with which of the four | the form did not take it, or has no field or no button for it | no |
| `other` | after the last press an auction runs, of an item with another name | yes, but not known to be this one |

- **Started** means that `page-auction` told `selling`, with the
  product's name, after the last press. The two readers give one name
  for one product: Whatnot writes a number after it in the auction, as
  `#23`, and [page-auction](page-auction.md#2-behaviour) takes that off.
  A press that was made, a form that closed or a line-up that moved is
  no sign. Seen by nobody in ten seconds, it is the guard's
  `notConfirmed`, and nothing is pressed again (L3).
- A bid made before the show may raise the price at once, so the
  price and the time are not held against the settings: the form was.

**It tidies up only before the last press.** Where the action ends
before that, "Stop everything" among the reasons, the menu or the form
is closed by the cross in its head. Either may still come then, as the
form after a stop, or the menu once the form is gone: for a second after
the end, or until the next `start`, the starter's own life sees to it
that it is closed too. Nothing typed stays behind. After the last press nothing is
touched, so that whatever Whatnot says in its form is there for the
seller to read. A menu or form that was open before is the seller's: it
is let be, and the answer is `open`.

**The part `run`.** For as long as the starter lives it sees to it
that the seller hears when starting an auction is off (D10). Its one
place is `opener`: that of the first product in the line-up that has
one. The need stands only while `page-lineup` tells of a product that
waits and `page-auction` tells `idle`, `sold` or `unsold`. At the end of
the line-up, with another tab open, and while an auction runs, nothing
is missing and no line shows. What the menu and the form lack shows only
at a press, as `slow` or `setting`.

**What it leaves to others.**

- The words for each reason, which product is next, and the settings
  last used: `run-sheet`.
- That a press is real, one at a time, the stop, every wait's end:
  `action-guard`.
- Finding the line-up and its rows: `page-lineup`. Reading what is on
  sale: `page-auction`.
- Opening the tab "Auction": the seller's own press.
- A product that is no auction, more than one piece of a product, and
  other fields of the form: nobody has asked for them.
- A way with other steps, a menu or form inside a frame or a shadow
  root, and words in another language than the owner's: a design's to
  mend.

## 3. Interface

Its face is `src/page-run/index.ts`, which slice 2 writes, and the
build links each name here to its source.

```ts
function starter(life: Life): Starter
type Starter = {
  start(leave: Leave, product: { at: number; name: string }, settings: Settings): Promise<Result<null, NotStarted>>
}
type Settings = { bid?: number; seconds?: number; late?: number; sudden?: boolean }

type NotStarted =
  | { kind: 'running' | 'unread' | 'off' | 'away' | 'moved' | 'open' | 'missing' | 'other' }
  | { kind: 'setting'; which: keyof Settings }
  | Refused | Unclear                // action-guard's
```

- `Life` is `lifecycle`'s, `Result` is `types`', and `Leave`,
  `Refused` and `Unclear` are `action-guard`'s. `at` counts from 0.
- `starter` takes the life that `shell` started its caller with, and
  hands that one to the guard's `act`, in the lane `start`. The need
  of the part `run` stands in it, so nobody can start an auction
  without the seller being told when it is off. It needs no line in
  `shell`'s list.
- The promise always settles, and never with a throw.
- It grows by one more field of `Settings`, with its line in the
  form's one list of settings: how each is found, put in and read
  back. The steps do not change for it.
- A unit test of `run-sheet` gives a stand-in for `starter`, which
  answers with each reason, those of the guard among them.

**What it asks of others,** before slice 2 can start:

- Of `page-lineup`: `rows`, its slice 3's, the products of the page it
  is handed, in order, each with its row's element.
- Of `fake-from-capture`, its slice 4: the opener in the piece
  `product`; the menu and the form as pieces of their own, left out of
  `page`; and a spot for each control and its word, each setting's
  field, and the cross of each. For `seconds` that is the button `Time`,
  for `late` the element whose children are its five buttons. No copy
  shows the row of lengths.
- Of `fake-whatnot`, its slice 6: those controls on the live screen,
  with Whatnot's words. Pressed as above they open the menu, then the
  form, and start that product's auction at the tab's time with the
  form's settings. In the form `seconds` and `late` are picked by a
  press on a button, as the second open question lists them: the row of
  lengths, drawn by hand, shows once `Time` is pressed, and the pick of
  `late` shows by its colours alone. Each cross closes. A test can hold
  the start back or have it refused, have the form not take a setting,
  take a control away, and ask which auctions were started, with what.

## Presentation

A person reads no word of this module's. While the part is off they
read `page-health`'s line, in `screen`'s notice, in the words that
the owner settled in [its doc](page-health.md#presentation): `Off:
starting an auction. The helper cannot find what it needs for it on
Whatnot's page. Use Whatnot's own screen for it.` What a refused or
failed start says is `run-sheet`'s to word, and to ask the owner.

Whatnot's menu and form open beneath the helper's screen, out of
sight: neither is lifted as a dialog of Chrome's own.

## 4. Acceptance

Line 2 is slice 3's, and all others slice 2's; until slice 3 an
action that made its last press ends as `notConfirmed`. Lines 1 to 7
are proved by unit tests in `src/page-run/`, in jsdom under Vitest's
fake clock, on the real `lifecycle`, `page-health` and
`action-guard`, with stand-ins for `page-lineup` and `page-auction`,
on pages that the tests make in the shapes that the outline shows.
Where a line says so, it is proved too end to end in `e2e/page-run/`:
in Playwright's own Chromium with no extension loaded, behind
`nowhere`, with the project's own make handed to the fake, `starter`
called from a bundle of the test's own in a world of its own, as
[page-video's](page-video.md#4-acceptance) does, a dialog lifted over
the page as `screen` lifts its own, and a leave from a real press on
a button in it. The build names each test's file.

1. Asked to run a product with settings, the auction begins in Whatnot's page with those settings. With all four given, the form's button is pressed once, and the form then shows each as asked. With one left out, its field is never written to or pressed, and so with one that the form shows already as asked, the switch among them. A length is picked where its row is there and where the press on `Time` brings it, 90 seconds by `1 min 30 sec`, and 10 by the row of lengths with `late` left as it was. The second of two products of one name is started from its own row. Each step is taken at the page's word, with the clock not moved. It starts too when asked within the turn in which `sold` is told, and when every opener leaves the page once the form is open. End to end: the fake says that one auction was started, of that product, with those settings; the same for a second product after the first has ended. Proved by a test of each.
2. It answers "started" only once the running auction can be seen. After the last press, with the form gone and the product out of the line-up but nothing told by `page-auction`, there is no answer; at `selling` with the product's name it is that it started; at `selling` with another name, `other`; at `sold`, `unsold`, `idle` and `unread` there is none yet; and 10 seconds after the press, `notConfirmed`, with nothing pressed again in a further hour of the clock. End to end: with the fake holding the start back there is no answer, and once it lets go it is that it started. Proved by a test of each.
3. When Whatnot's controls are not where they should be, it does nothing and says so. With no opener in the row, with two, with one of another word, with one switched off: `missing`, and nothing was pressed. With the line-up or the part `run` not whole: `off`. With another tab open over rows of a product's shape: `away`, and nothing was pressed; opened while the form is open, the same, and the last press was not made. With another product at the place, and with none waiting: `moved`. With a menu or the form open: `open`, and it stands as it was. With a menu that has no line of that word, and with a form with no button of its word or one that stays switched off: `slow` at five seconds, and neither another line nor another button was pressed. With the menu left standing after its line was pressed, that line is not pressed again as the form's button. Where a product takes another place while the form is open: `moved`, and the last press was not made. End to end: with the opener taken away, `missing` or `off`, and the fake says that nothing was started. Proved by a test of each.
4. It never starts a second auction while one runs (L3). With `selling` told at the start: `running`, and nothing was pressed; with `unread`, and with the part `auction` not whole though `idle` was told last: `unread`. With any of these only once the form is open: the same, and the last press was not made. A second `start` within the first's way is the guard's `busy`. End to end: two real clicks of a double click start one auction, and a `start` while the show's own auction runs is `running`. Proved by a test of each.
5. An auction with other settings than those asked is not started. For each of the four: with no field for it, with a field that keeps its old value, and with one that is changed back right before the last press, the answer is `setting` with its name, and the last press was not made. The same with a length or a late time that has no button or two, and with the buttons of `late` all drawn alike, or two of them unlike the rest, for a second. One whose colours come half a second after the press is taken. A field that shows the same number in another form is taken. End to end: with the fake's form not taking the bid, `setting` with `bid`, and nothing was started. Proved by a test of each.
6. Before the last press it leaves Whatnot's page as it was. Ended at each step, by a reason of its own, by the guard's `slow` and by "Stop everything", neither menu nor form is open a turn later, and nothing was started. A menu that comes back half a second after the form's cross, and a form that comes so late after the menu's line, are closed too; one opened two seconds after the end is let be. After the last press, with an answer or without one, it presses, fills and closes nothing more. When the life ends, the promise settles, and the module has no observer and no timer set. Proved by a test of each; the stop with the form open end to end too.
7. The seller hears when starting an auction is off, and only then. With a product waiting, nothing on sale and no opener on the page, `health` hears `run` off at five seconds of the clock, with its line as Presentation has it, word for word, and hears it back within a second of the opener being there. With no product waiting, with another tab open, and while `selling` or `unread` is told, it never does. After the life has ended no line names it. Proved by a test of each.
8. It drives Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt`, `make.json`, the two copies and the owner's answers, and its entry under Built says by what shape and word it knows each control, and how each setting is put in and read back. The cross alone goes by its shape, as the one button in the panel's head: nobody has given its word. It builds where the three modules above give what is asked of them, and the make has the menu and the form. Otherwise it builds nothing and reports the slice blocked. That Whatnot takes a script's press, where its row of lengths comes, that its form reads as asked, and that it starts what was asked, no test can show: it is the owner's try that ends phase 3. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
or, the last four, by the look of 2026-12-24, and can be undone later.
How Whatnot's page looks and works is the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| A control is known by its shape and its word together. Taken, for review. | A wrong press here is a real one, on a live show (D16). Where Whatnot changes a word, starting is off and says so (L1). | The shape alone, as the readers go: two lines of one menu are alike in a copy, which holds no word (D12). The word alone: it may stand elsewhere on the page. |
| A press is the whole of a person's. Taken, for review. | Tried: with the click alone the menu of one widely used kit (Radix) stayed shut, and with the whole those of two kits and a plain one opened, each once. Nothing is hidden (D16). | The click alone. Chrome's own debugger, which makes real presses: a permission that shows a warning bar (D14), and a disguise (D5). |
| A setting the form does not show as asked ends the start. Taken, for review. | An auction cannot be taken back once a bid is in. Tried: one kind of list did not take the choice, and only reading it back showed that. | Starting all the same and saying so: too late. |
| A setting not given stays as Whatnot's form has it. Taken, for review. | The form comes filled in by the product's own listing. Which of the seller's last settings go over that is `run-sheet`'s to say. | All four asked for each time: a form that lacks one could never be used. |
| "Started" is `selling` with the product's name, told by `page-auction` after the last press. Taken, for review. | Line 2. One module reads the auction, and the start is judged by what viewers get. | The form closing: it closes on a failure too. The product leaving the line-up: it may stay (`page-lineup`'s first question). |
| `other` is a reason, not a start. Taken, for review. | Someone else may have started it, or the wrong one began. A row halts, and the seller looks (D16). | Waiting on for the right name: ten seconds with a wrong auction on. |
| It tidies up before the last press and never after. Taken, for review. | An open form would block the next start, and nobody sees it beneath the helper's screen. After the press the form may hold Whatnot's own word of what went wrong. | Closing it always: that word is lost. Never: the next press is `open`. |
| A menu or form already open is let be. Taken, for review. | It may be the seller's own, half filled in, for another product. | Using it, or closing it: their work lost. |
| The part `run` is needed only while a product waits and nothing is on sale. Taken, for review. | The line must not show with nothing wrong, as after the last product. | A need for as long as the starter lives: a false line then. |
| `run` is asked for at the start alone, `auction` and `lineup` again right before the last press. Taken, for review. | The guard's design has a part ask again before `last`. What that press rests on is that nothing runs and that the product is the right one; the opener has done its work, and a page may hide it beneath its form. | `run` again too: each start might end as `off`, with the form open and nothing wrong. |
| One `starter` for a life, with `start` on it. Taken, for review. | The need and the action share one life, and none can be had without the other. | `start` alone, with a life each time: the part would be named off only once pressed. A line of its own in `shell`'s list: an order to keep. |
| The rows come from `page-lineup`, as elements of the page it is handed. Taken, for review. | One break is mended once (L1). | A finder of its own: the two may differ on which product is first. |
| `depends` gains `types`, `lifecycle`, `fake-whatnot` and `fake-from-capture`; the done-check the end-to-end tests. Taken, for review. | jsdom has neither a lifted dialog nor a second world, and both matter to a press and to a field. | Unit tests alone, as the draft had it. |
| Which time of `late` is picked is read by the colours in which Chrome draws the five. Taken, for review. | The copy has no other mark of it, and the owner says that the picked one is white. Tried in Chromium, beneath a lifted dialog and from a world of its own: right at once, with the colour on the button or on its text, and within 0.2 seconds where it fades that long. | Its class name (L1). White by its number: another theme, another colour. Not read back: an auction with another time than asked could start. |
| The row of lengths is opened by a press on `Time` where it is not there. Taken, for review. | The owner sees the row, and the copy with the form open has none. Both hold so. | A copy with the row open first (`docs/QUEUE.md`): the words are known, and a length not found starts nothing. |
| Another tab open is a reason of its own, `away`, and no need of `run` stands then. Taken, for review. | `page-lineup` tells it apart, and one press on "Auction" mends it, where `moved` would send the seller to look at the order. | `moved`. The line that starting is off: false. Opening the tab: a press that nobody asked for (D16). |
| The menu and the form are closed by the cross in the head. Taken, for review. | Both have it, in one shape. They are no dialog and no menu by any mark in the copies, so nothing says that Escape closes them. | Escape, as designed at first. `Cancel`: the form alone has it. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D16 for how it acts, D5
  for what it may be, D10 for stepping aside, D12 for what a copy
  keeps. [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3,
  L5.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and what a `page-*` module may use.
- [action-guard.md](action-guard.md): "An action's way", "How it
  ends", "Which life" and "When a part goes off"; `act` and its
  `step`; how a unit test makes a real press.
- [page-lineup.md](page-lineup.md): a product's place and name, "The
  tabs", and `rows`. [page-auction.md](page-auction.md):
  the five states, and what a listener set in the turn of a change is
  told. [page-health.md](page-health.md): `need`, `whole`, the line.
- [lifecycle.md](lifecycle.md): `watch`, `after`, `atEnd`, a part of
  a life. [types.md](types.md): a result and a reason.
- [screen.md](screen.md): "The two screens", for what lies over
  Whatnot's page.
- [fake-from-capture.md](fake-from-capture.md): "The outline", which
  slice 2 reads first, "The map" and the pieces.
  [fake-whatnot.md](fake-whatnot.md): what the fake answers a press.
  [page-video.md](page-video.md): the pattern of an end-to-end test
  with no extension. [page-capture.md](page-capture.md): what of a
  menu and a form a copy keeps.
- The copies with [the menu open](../../captures/whatnot-page-2026-12-23-205840.txt)
  and with [the form open](../../captures/whatnot-page-2026-12-23-205845.txt),
  each from line 577 on.
- [run-sheet.md](run-sheet.md): who asks for a start, and words each
  reason. [try-run-next.md](try-run-next.md): the walkthrough.
- [eslint.config.js](../../eslint.config.js): what a `page-*` module
  may name.
- [sources/idea.md](../sources/idea.md): the owner's wish, in the
  first two sentences.

## 7. Open questions

### On your computer, how do you start an auction on Whatnot's own screen? The helper will press the same buttons for you, and finds each by the words on it, so it needs them exactly as they read.

Decided: In three presses: "Product Actions" on the product in the list,
  then "Start Auction" in the menu that opens, then "Start Auction"
  again under the form that opens, by the owner, 24 December 2026.

- In three presses (recommended): "Product Actions" on the product in
  your list, then "Start auction" in the menu that opens, then "Start
  Auction" under the form that opens. That is how Whatnot's help
  pages describe it. If it is right but a word is different, answer
  with the words as they read.
- With a button on the product itself: there is no menu, and the form
  opens at once. Answer with the button's words, and those of the
  button that then starts it. This part is changed a little before it
  is built.
- With one press: nothing opens, and the auction starts with the
  settings that the product has. The settings are then set somewhere
  else, so this part is designed anew before it is built.
- Something else: answer with each press in order, and the words on
  each button.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### What can you set in the form that opens before an auction starts? The helper fills it in with the settings you used last, then checks that the form shows them. If it does not, the helper starts nothing and says so.

Decided: More, in a panel headed "Auction Settings". From top to bottom:
  "Format": "Sudden Death", a switch, off, with "This means when you're
  down to 00:01, the last person to bid wins!" "Settings": "Starting
  Price", a box to type a number in, as 15; "Time", which reads "30
  sec", with a row of buttons under it that scrolls sideways: 2 sec, 3
  sec, 5 sec, 7 sec, 10 sec, 15 sec, 20 sec, 30 sec, 45 sec, 1 min, 1
  min 30 sec, 2 min, 2 min 30 sec, 3 min, 3 min 30 sec, 4 min, 4 min 30
  sec, 5 min. "Counter-Bid Time", with "When the auction has less than
  10 seconds remaining, any new bids will reset the timer to the
  selected amount." and the buttons 2 sec, 3 sec, 5 sec, 7 sec, 10 sec.
  The button picked is white. At the foot "Cancel" and "Start Auction",
  and a cross at the top right, by the owner, 24 December 2026.

- Four things (recommended): the starting bid, how long it runs, the
  seconds that a late bid puts the time back to, and Sudden Death on
  or off. That is what Whatnot's help pages name. Say for each
  whether you type it, pick it from a list or switch it, and what it
  says beside it.
- Fewer or more: answer with each thing in the form from top to
  bottom, as it reads, and say which ones you change on a show.
- There is no such form: the settings stand somewhere else, so this
  part is designed anew before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Are two more saved copies of Whatnot's page in the project: one with the product's menu open, and one with the form open that starts an auction? The builders know Whatnot's page only from your copies, and a copy holds only what is open at that moment. The Capture button may close the menu when you press it, so a way to save it open is built first.

Decided: Both are in: the menu in the copy of 23 December 2026 at
  20:58:40, the form in that of 20:58:45, by the owner, 24 December
  2026.

- Both are in (recommended): you answer this once a conversation has
  told you that you can save them, and then that both files are in
  the project. "Run next" can then be built and tested on Whatnot's
  real page.
- Only the one with the form is in: this is right if no menu opens on
  your screen. If one does, the builders cannot find its line, and
  this part waits for the other copy.
- Neither: this part waits, and "Run next" with it. Without them the
  helper would press buttons on your live show by a guess.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When nothing is on sale, is the button that starts an auction there on your products all the time, also before you go live? When the helper cannot find it for five seconds, its notice reads: "Off: starting an auction. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it."

Decided: All the time, by the owner, 23 December 2026.

- All the time (recommended): the line then shows only when something
  is wrong, and nothing needs to change.
- Only once I am live: before that you read the line for a while with
  nothing wrong, and it goes by itself. The helper cannot tell "not
  there yet" from "Whatnot changed its page", so it says the same for
  both.
- Only when the mouse is over the product, or the product is opened:
  the helper then needs one more step to reach it, so this part is
  changed before it is built.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-run (2026-12-23),** written before any copy was
in, from excerpts of Whatnot's help pages. Tried outside the repository
in Chromium 159, from a world of its own beneath a lifted dialog, on a
made-up page with menus of Radix, of Headless UI and a plain one, and a
form of React's: what Decisions gives, and that the form took a typed
bid and a switch, that its button started the auction once, with those,
and that the focus stayed in the helper's dialog.

affects: page-lineup, fake-from-capture, fake-whatnot, page-capture

**The look after those of `page-lineup` and `page-auction`
(2026-12-24),** the first with the copies and the owner's answers in.
New: the form as it is, `away`, the cross, and the last four decisions.
`page-auction` gives an item under the line-up's name, so slice 3 waits
for no answer. Tried on the trees of the eleven copies: the menu is in
one, the form in one, and each product's row has one opener, also while
an auction runs. The four settings were tried in Chromium 159 on a
made-up form, and not on Whatnot's.

affects: fake-from-capture, fake-whatnot, run-sheet, try-run-next, page-capture
