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

**The way** is Whatnot's own, as its help pages have it for a
computer. No builder has seen it (L5), so the first three open
questions ask, and slice 2 finds each control by the owner's answers
and `fakes/captured/outline.txt` (line 8).

| Step | It presses or fills | It goes on when |
|---|---|---|
| 1 | the **opener**, a control in the product's row: `Product Actions` | Whatnot's menu is on the page |
| 2 | the menu's line `Start auction` | Whatnot's form is on the page |
| 3 | each setting it was given, in the form | the form shows every one as it was asked |
| 4 | the form's button `Start Auction`: the last press | the auction is seen to run |

- **A control is known by its shape and its word together:** the
  shape from the outline, the word, as its text or its label, from
  the owner. Capitals and white space count for nothing. With none
  that fits, with two, or with one that is switched off, there is no
  control. In that menu may stand a line that deletes the product: a
  shape alone presses the wrong one.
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

One left out stays as Whatnot's form has it, and so does whatever
else the form holds. Each one given is put in and read back. The form
has a second to show it, as the same number however it is written:
60 seconds may read `60`, `1:00` or `1m`. All are read back once more
right before the last press. A form that shows another value, or has
no field for it, ends the action: an auction with other settings than
the seller's is not started.

**What it looks at first,** in this order, before it touches the
page. The first three it looks at again right before the last press:

| It looks whether | If not, the reason |
|---|---|
| no auction runs: `page-auction` tells `selling` | `running` |
| that can be told: `whole` says no for `auction`, or `unread` is told | `unread` |
| the line-up is there: `whole` for `lineup`; and the product stands at its place in it, under its name. Where the form names the product, that name counts too | `off`; `moved`, also where no product waits |
| `whole` finds the part `run` | `off` |
| neither that menu nor that form is open already | `open` |
| the product's row has its opener | `missing` |

It reads both readers anew for each look, and brings the need of `run`
up to date before it asks for it: a start asked for in the very turn
in which the last auction ended is no `off`. Once the opener is
pressed it is needed no more, and Whatnot may take it away while its
form is open: neither it nor `run` is looked at again.

The page is read in the very turn of the last press, so an auction
that began meanwhile, by the seller's hand, in another tab or on a
phone, is seen as far as Whatnot's page shows it.

**How it ends.** The answer is that it started, or a reason: one of
[the guard's](action-guard.md#2-behaviour), or one of these.

| Reason | When | Was anything started? |
|---|---|---|
| `running`, `unread`, `off`, `moved`, `open`, `missing` | as above | no |
| `setting`, with which of the four | the form did not take it, or has no field for it | no |
| `other` | after the last press an auction runs, of an item with another name | yes, but not known to be this one |

- **Started** means that `page-auction` told `selling`, with the
  product's name, after the last press. The two readers give one name
  for one product, as the recommended answer to
  [page-auction's second question](page-auction.md#7-open-questions)
  has it; line 8 says what holds if not. A press that was made, a form
  that closed or a line-up that moved is no sign. Seen by nobody in
  ten seconds, it is the guard's `notConfirmed`, and nothing is
  pressed again (L3).
- A bid made before the show may raise the price at once, so the
  price and the time are not held against the settings: the form was.

**It tidies up only before the last press.** Where the action ends
before that, "Stop everything" among the reasons, the menu is closed
by Escape, and the form by its own way out, or by Escape where it has
none (each tried). Nothing typed stays behind. After the last press
nothing is touched, so that whatever Whatnot says in its form is
there for the seller to read. A menu or form that was open before is
the seller's: it is let be, and the answer is `open`.

**The part `run`.** For as long as the starter lives it sees to it
that the seller hears when starting an auction is off (D10). Its one
place is `opener`: that of the first product in the line-up that has
one. The need stands only while a product waits and `page-auction`
tells `idle`, `sold` or `unsold`. At the end of the line-up, and
while an auction runs, when Whatnot may take the control away,
nothing is missing and no line shows. What the menu and the form lack
shows only at a press, as `slow` or `setting`.

**What it leaves to others.**

- The words for each reason, which product is next, and the settings
  last used: `run-sheet`.
- That a press is real, one at a time, the stop, every wait's end:
  `action-guard`.
- Finding the line-up and its rows: `page-lineup`. Reading what is on
  sale: `page-auction`.
- A product that is no auction, more than one piece of a product, and
  other fields of the form: nobody has asked for them.
- A way of Whatnot's with other steps than these, a menu or form
  inside a frame or a shadow root, and words in another language than
  the owner's page: nothing is built on a guess (line 8), and it is a
  design's to mend.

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
  | { kind: 'running' | 'unread' | 'off' | 'moved' | 'open' | 'missing' | 'other' }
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

**What it asks of others,** before slice 2 can start; each is given
by a look of that module:

- Of `page-lineup`: `rows(page: Document): readonly { name: string;
  row: Element }[]`, the products of the page it is handed, in order,
  each with its row's element, and none where the list cannot be
  read. For `page-*` modules alone. The list is then found in one
  module, as its Interface foresaw.
- Of `fake-from-capture`: the opener in the piece `product`; the menu
  and the form as pieces of their own, cut from the copies that show
  them and left out of `page`; and a spot for each control and its
  word, each setting's field, the form's way out and, where it has
  one, the product's name.
- Of `fake-whatnot`: those controls on the live screen, with
  Whatnot's words. Pressed as above they open the menu, then the
  form, and start that product's auction at the tab's time with the
  form's settings. A test can hold the start back or have it refused,
  have the form not take a setting, take a control away, and ask
  which auctions were started, with what.
- Of `page-capture`: a way to save a copy while a menu is open. A
  press of Capture by mouse closed it before the copy was made; a key
  heard by the page left it open (both tried).

## Presentation

A person reads no word of this module's. While the part is off they
read `page-health`'s line, in `screen`'s notice, in the words that
the owner settled in [its doc](page-health.md#presentation): `Off:
starting an auction. The helper cannot find what it needs for it on
Whatnot's page. Use Whatnot's own screen for it.` What a refused or
failed start says is `run-sheet`'s to word, and to ask the owner.

Whatnot's menu and form open beneath the helper's screen, out of
sight. Should Whatnot lift its form as a dialog of Chrome's own, it
shows over the helper's screen until the auction starts.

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

1. Asked to run a product with settings, the auction begins in Whatnot's page with those settings. With all four given, the form's button is pressed once, and the form then shows each as asked. With one left out, its field is never written to. The second of two products of one name is started from its own row. Each step is taken at the page's word, with the clock not moved. It starts too when asked within the turn in which `sold` is told, and when every opener leaves the page once the form is open. End to end: the fake says that one auction was started, of that product, with those settings; the same for a second product after the first has ended. Proved by a test of each.
2. It answers "started" only once the running auction can be seen. After the last press, with the form gone and the product out of the line-up but nothing told by `page-auction`, there is no answer; at `selling` with the product's name it is that it started; at `selling` with another name, `other`; at `sold`, `unsold`, `idle` and `unread` there is none yet; and 10 seconds after the press, `notConfirmed`, with nothing pressed again in a further hour of the clock. End to end: with the fake holding the start back there is no answer, and once it lets go it is that it started. Proved by a test of each.
3. When Whatnot's controls are not where they should be, it does nothing and says so. With no opener in the row, with two, with one of another word, with one switched off: `missing`, and nothing was pressed. With the line-up or the part `run` not whole: `off`. With another product at the place, and with none waiting: `moved`. With a menu or the form open: `open`, and it stands as it was. With a menu that has no line of that word, and with a form with no button of its word or one that stays switched off: `slow` at five seconds, and neither another line nor another button was pressed. Where a product takes another place while the form is open: `moved`, and the last press was not made. End to end: with the opener taken away, `missing` or `off`, and the fake says that nothing was started. Proved by a test of each.
4. It never starts a second auction while one runs (L3). With `selling` told at the start: `running`, and nothing was pressed; with `unread`, and with the part `auction` not whole though `idle` was told last: `unread`. With any of these only once the form is open: the same, and the last press was not made. A second `start` within the first's way is the guard's `busy`. End to end: two real clicks of a double click start one auction, and a `start` while the show's own auction runs is `running`. Proved by a test of each.
5. An auction with other settings than those asked is not started. For each of the four: with no field for it, with a field that keeps its old value, and with one that is changed back right before the last press, the answer is `setting` with its name, and the last press was not made. A field that shows the same number in another form is taken. End to end: with the fake's form not taking the bid, `setting` with `bid`, and nothing was started. Proved by a test of each.
6. Before the last press it leaves Whatnot's page as it was. Ended at each step, by a reason of its own, by the guard's `slow` and by "Stop everything", neither menu nor form is open a turn later, and nothing was started. After the last press, with an answer or without one, it presses, fills and closes nothing more. When the life ends, the promise settles, and the module has no observer and no timer set. Proved by a test of each; the stop with the form open end to end too.
7. The seller hears when starting an auction is off, and only then. With a product waiting, nothing on sale and no opener on the page, `health` hears `run` off at five seconds of the clock, with its line as Presentation has it, word for word, and hears it back within a second of the opener being there. With no product waiting, and while `selling` or `unread` is told, it never does. After the life has ended no line names it. Proved by a test of each.
8. It drives Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt`, `make.json` and the owner's answers, and its entry under Built says by what shape and word it knows each control, and how each setting is put in and read back. It builds where the four modules above give what is asked of them, the make has the menu and the form, each control can be told by shape and word, and the answers do not speak against the way. Otherwise it builds nothing and reports the slice blocked. Slice 3 is blocked in the same way where the owner's answer to `page-auction`'s second question gives an item another name than the line-up does, and `page-auction` does not give it under the line-up's: every good start would be `other`. That Whatnot takes a script's press, and starts what was asked, no test can show: it is the owner's try that ends phase 3. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. How Whatnot's page looks and works is not
among them: that is the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| A control is known by its shape and its word together. Taken, for review. | A wrong press here is a real one, on a live show (D16). Where Whatnot changes a word, starting is off and says so (L1). | The shape alone, as the readers go: two lines of one menu are alike in a copy, which holds no word (D12). The word alone: it may stand elsewhere on the page. |
| A press is the whole of a person's. Taken, for review. | Tried: with the click alone the menu of one widely used kit (Radix) stayed shut, and with the whole those of two kits and a plain one opened, each once. It is what such a page listens for, and nothing is hidden (D16). | The click alone. Chrome's own debugger, which makes real presses: a permission that shows a warning bar (D14), and a disguise (D5). |
| A setting the form does not show as asked ends the start. Taken, for review. | An auction cannot be taken back once a bid is in. Tried: one kind of list did not take the choice, and only reading it back showed that. | Starting all the same and saying so: too late. Trying another way to put it in: a guess on a live show. |
| A setting not given stays as Whatnot's form has it. Taken, for review. | The form comes filled in by the product's own listing. Which of the seller's last settings go over that is `run-sheet`'s to say. | All four asked for each time: a form that lacks one could never be used. |
| "Started" is `selling` with the product's name, told by `page-auction` after the last press. Taken, for review. | Line 2. One module reads the auction, and the start is judged by what viewers get. | The form closing: it closes on a failure too. The product leaving the line-up: it may stay (`page-lineup`'s first question). |
| `other` is a reason, not a start. Taken, for review. | Someone else may have started it, or the wrong one began. A row halts, and the seller looks (D16). | Waiting on for the right name: ten seconds with a wrong auction on. |
| It tidies up before the last press and never after. Taken, for review. | An open form would block the next start, and nobody sees it beneath the helper's screen. After the press the form may hold Whatnot's own word of what went wrong. | Closing it always: that word is lost. Never: the next press is `open`. |
| A menu or form already open is let be. Taken, for review. | It may be the seller's own, half filled in, for another product. | Using it, or closing it: their work lost. |
| The part `run` is needed only while a product waits and nothing is on sale. Taken, for review. | The line must not show during each auction or after the last product, with nothing wrong. | A need for as long as the starter lives: a false line at each auction, should Whatnot take the control away then. |
| `run` is asked for at the start alone, `auction` and `lineup` again right before the last press. Taken, for review. | The guard's design has a part ask again before `last`. What that press rests on is that nothing runs and that the product is the right one; the opener has done its work, and a page may hide it beneath its form. | `run` again too: each start might end as `off`, with the form open and nothing wrong. |
| One `starter` for a life, with `start` on it. Taken, for review. | The need and the action share one life, and none can be had without the other. | `start` alone, with a life each time: the part would be named off only once pressed. A line of its own in `shell`'s list: an entry file changed, and an order to keep. |
| The rows come from `page-lineup`, as elements of the page it is handed. Taken, for review. | The list is found in one module, and one break is mended once (L1). | A finder of its own: two that may differ on which product is first. |
| `depends` gains `types`, `lifecycle`, `fake-whatnot` and `fake-from-capture`; the done-check the end-to-end tests. Taken, for review. | jsdom has neither a lifted dialog nor a second world, and both matter to a press and to a field. | Unit tests alone, as the draft had it. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D16 for how it acts, D5
  for what it may be, D10 for stepping aside, D12 for what a copy
  keeps. [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3,
  L5; its Sources have Whatnot's help page on starting an auction.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and what a `page-*` module may use.
- [action-guard.md](action-guard.md): "An action's way", "How it
  ends", "Which life" and "When a part goes off"; `act` and its
  `step`; how a unit test makes a real press.
- [page-lineup.md](page-lineup.md): a product's place and name, and
  the seam for a row's element. [page-auction.md](page-auction.md):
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

**1, the design of page-run (2026-12-23).** Every section written,
from the designs of `action-guard`, `page-health`, `page-lineup`,
`page-auction`, `screen`, `fake-from-capture`, `fake-whatnot` and
`page-capture`, and the stub of `run-sheet`. No copy is in
`captures/` yet, so nothing of Whatnot's controls was seen: the way,
its words and the four settings are from search excerpts of Whatnot's
help pages. No code landed. Tried outside the repository in Chromium
159, from a world of its own beneath a lifted dialog, on a made-up
page with menus of Radix, of Headless UI and a plain one, and a form
of React's in a Radix dialog. The click alone opened two of the three
menus, and the whole press all three. The form took a typed bid, a
choice in a plain list and a switch, and its button started the
auction, once, with those three. It did not take a choice in Radix's
own list, which reading back showed. The whole way took 58
ms. The way out and Escape closed the form with nothing started, and
Escape the menu. With a menu open, a mouse press in the corner had
closed two of the three by its click; at the pointer's going down,
and at a key, all still stood. A form open stayed so either way. The
focus stayed in the helper's dialog. Not tried: `action-guard` and
the two readers, which are not built, the fake's page and a make.
Acceptance went from four draft lines to eight: the four are lines 1
to 4, made observable, and lines 5 to 8 hold what the design added.
The review put right what is asked again before the last press, and
what a start in the turn of an auction's end meets.

affects: page-lineup, fake-from-capture, fake-whatnot, page-capture
