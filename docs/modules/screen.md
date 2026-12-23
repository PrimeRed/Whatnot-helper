---
module: screen
state: approved
approved: 2026-12-23
kind: screen
phase: 2
order: 4
depends: [types, shell, lifecycle, store, page-video, page-health, fake-whatnot]
files: [src/screen/**, e2e/screen/**]
sources: [docs/sources/idea.md, docs/sources/sketch-note.md, docs/sources/video-drag-note.md]
connectors: []
done_check: "pnpm -s unit src/screen/ && pnpm -s e2e e2e/screen/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of screen", size: S, state: landed}
  - {id: 2, kind: build, title: "the layout round the vertical video, with its places", size: M, state: todo}
  - {id: 3, kind: build, title: "the notice line and the way back to Whatnot's own screen", size: S, state: todo}
  - {id: 4, kind: build, title: "dragging the video aside, its place kept", size: S, state: todo}
---

# screen: the helper's whole screen

## 1. Purpose

"I need a new interface to my whatnot streams- the interface is cluttered with things I dont use". The whole screen that replaces Whatnot's seller screen on a landscape computer monitor (D8): the vertical video at the window's full height, in the centre until the seller drags it aside (D23), the actions on one side with what is on sale on top and the biggest nearest the video, the chat on the other, the host's strip. It gives each feature its place and a notice line, and keeps Whatnot's own screen one press away (D10). It holds no feature itself, and ending a show stays on Whatnot's screen.

## 2. Behaviour

A part of the page's script, which `shell` starts on the seller live
page before every part that fills a place. All of it is one element
of the helper's own at the page's root, with an open shadow root.
It reads nothing of Whatnot's page, and changes nothing else in it.

**The two screens.** One of them shows at any time.

| Showing | The seller sees | Whatnot's page |
|---|---|---|
| the helper's screen | The helper's screen over the whole window, the video in its place. | Stands beneath as it was, and takes no press, no focus and no Tab: Chrome holds it so while the helper's screen is lifted over it as a dialog (tried). A dialog that Whatnot's page lifts itself shows over the helper's screen, and works (tried). |
| Whatnot's own screen | Whatnot's page as it is without the helper, and the box in its corner. | Works as ever, the video where Whatnot has it. |

**The switch** is a button in the box, and one key (Presentation).
Each press goes from the one screen to the other at once, loading
nothing. A held key's repeats are no presses, on the switch and
`Swap sides` neither, and until it is let go those of the key that
switched reach neither Whatnot's page nor a box of the helper's
(tried). The key with Ctrl, Alt, Shift or the Windows key is not
this module's. To Whatnot's own: the placing of the video is ended
first ([page-video](page-video.md#2-behaviour)), then the helper's
screen is taken down, and the focus is back where it was in
Whatnot's page (tried). To the helper's: the screen is lifted, the
video placed, and the focus is back in the box to type in that had
it at the key's press, or that a press of the switch took it from,
the cursor where it was. With no such box, or with it gone, the
focus is on the switch (all tried). What the features drew stays in
their places, out of sight, and they go on. The key is heard on both
screens, also while the seller types in a box, where it types
nothing. Escape does not take the helper's screen down; should
another hand close it, that is a switch like any other.

**Which shows first.** At its start the part asks `store` for its
item (Data and state). Until the answer, Whatnot's own screen shows,
with the box; then the screen that the item names. With a reason in
the answer's place, whichever, it goes by the item's start and says
nothing. Each switch, each swap and each move of the video is saved.
Where a save fails, the change holds for this page, and the notice
says so until the next of them (Presentation).

**The layout** is in px (L12), as the owner settled it in the first
open question. In a window whose page is 1920 by 950, as a normal
Chrome window has it on a 1920 by 1080 monitor, with the video in
the centre:

| Area | Where | Size | Holds |
|---|---|---|---|
| the notice | across the top | the window's width, and as high as its lines. With no line, nothing | the lines |
| the video's place | the middle | 534 by 950: all the height under the notice, and 9:16 of it wide | the picture, which `page-video` lifts over it |
| the actions' side | on the left to begin with | 693 wide | `status` across its top, 120 high; under it `run` in the half nearest the video, the outer half being for the places of later modules; the host's strip along its foot, 72 high |
| the chat's side | on the right to begin with | 693 wide | `questions` in its lowest third, `chat` in the rest, above it |
| the box | the bottom left corner, on both screens | 56 high; 104 where its buttons need two rows | from the corner on: `stop`; `tools`; the switch; `Swap sides`, on the helper's screen alone |

The two sides share what the video leaves, equally until the seller
moves it. The box takes the foot of whichever side is on the left,
under the strip where that is the actions'. Its first button is 8 px
from the window's left edge and its foot, and what does not fit
beside it goes to a row above: "Stop everything" is always at the
very corner. An empty place leaves no gap. `Swap sides` puts each
side where the other was, and the box stays. Nothing of the helper's
lies over the video's place. A line in the notice makes all beneath
it lower: the place is then smaller, still 9:16, and the picture
follows it. The notice takes a third of the window's height at most,
and scrolls within itself beyond that. In another window `status`,
the strip and the box keep their heights and the rest follows the
window, down to 900 by 480, where the place is 270 by 480 and each
side 315 wide. In a smaller one the helper's screen scrolls as a
whole, so that no control is lost. The wheel never moves Whatnot's
page beneath (tried).

**Moving the video** (D23). The seller takes hold of the picture
anywhere and drags it left or right. The hand is on the place: the
picture over it takes no press, so the place hears it (tried).

| The seller | The video |
|---|---|
| presses on it, and lets go within 6 px of there | stays: a press alone does nothing |
| drags it further | goes with the mouse, left and right alone, at its full height. The sides take what it leaves as it goes |
| double-clicks it | is in the centre again |
| reaches the place with Tab, and presses the left or the right arrow | goes 16 px that way |
| presses Enter there | is in the centre again |

Neither side gets narrower than 360, or than half of what the video
leaves where that is less: in so narrow a window the video stays in
the centre. What is kept is the actions' share of what the video
leaves, so another window and a line in the notice keep the share,
within that least. After `Swap sides` each side has the width it
had, and the video stands as far to the other side of the centre. A
move is saved once, when the mouse or the key is let go. One that is
cut off, as by the switch, ends as if let go.

On Whatnot's own screen only the box shows, in the same corner, with
the notice's lines above it, 480 wide at most. The box's rows break
as on the helper's screen, by the same width and with a switch as
wide under either word: so the switch too is in one spot on both.
Every other point of the window is Whatnot's own.

**A place** is an element in the shadow root that one feature fills.
The places are a closed list:

| Place | For | In |
|---|---|---|
| `status` | `status-block` | the actions' side |
| `chat`, `questions` | `quiet-chat`, `questions` | the chat's side |
| `run` | `run-sheet` | the actions' side |
| `stop`, `tools` | `stop-all`; `page-capture`'s button | the box |

`fill` gives a place's element for as long as a life lasts, and
takes the filler's own styles with it, which hold inside the shadow
root alone. A place has one filler: a second is answered `taken`.
With no screen started, `fill` answers `none`. When the life ends
the place is empty again, and its styles are gone. A place that
nobody fills shows nothing. A module whose design needs a place adds
its name to the list, with its area, its order there and its part in
lines 1, 3 and 6 of Acceptance, in the slice that builds it. The
first is `write` of [chat-box](chat-box.md#3-interface), between
`chat` and `questions`. It is as high as what it holds, and takes
that from `chat` alone, so `questions` stays where it is. Where the
side is too low even without `chat`, it scrolls within itself
(tried).

Whatnot's styles do not reach inside the shadow root, and the
element itself is held against them (tried). Every place gets the
shared look, colours, sizes and the focus ring, as custom
properties that the source lists, the notice's red and grey among
them.

**The notice** holds lines, each plain text (D15), in two tones: a
`fault`, and `news`. `page-health`'s line, which this module hears
from `health`, is a fault and stands first; the others follow in the
order they were set. A line stays until the function that `notice`
gave back is called, or its life ends. A fault is said to a screen
reader at once, news when it next pauses. A feature's line is the
feature's own words, asked of the owner in its design, and never
what a stranger wrote.

**Keys.** A key pressed in the helper's screen is stopped at the
helper's element. A listener that Whatnot's page set at the window,
to hear keys first, still hears it (tried).

**What it tells.** `shows` hands a listener which screen shows, at
once and at each switch, as plain data. `own` gives this module's
one element. With `page-capture`'s button in `tools` it is every
element that the helper has put into Whatnot's page.

**When its life ends**, the placing has ended, the element is out of
the page, and Whatnot's page is as it was.

**What it leaves to others.**

- What a place holds, its words and its keys: the feature's, and
  `shortcuts`'. Ending a show: Whatnot's own screen (D10).
- `page-capture`: its button and its two lines. Slice 3 hands them a
  seat, made of `fill` with `tools`, `notice` and `own`, where it
  puts `screen` on the list of the page's parts
  ([page-capture](page-capture.md#2-behaviour)). Where `fill` gives
  no place it hands no seat, and that module's own box stands.
- The parts that act on Whatnot's page beneath the helper's screen:
  a script's press reaches a control there, and a field takes no
  focus (tried, `docs/QUEUE.md`).
- `settings`: offering the side too. It saves the same item, and
  word of that needs `store`'s tell (`docs/QUEUE.md`).
- A dialog that a feature lifts: kept off the video's place, since
  the picture lies over everything (D8).

## 3. Interface

Its face is `src/screen/index.ts`, which the next slice writes, and
the build links each name here to its source.

```ts
const screen: PagePart   // its line in shell's list of the page's parts, before the fillers

type Place = 'status' | 'chat' | 'questions' | 'run' | 'stop' | 'tools'
function fill(life: Life, place: Place, styles?: string): Result<HTMLElement, { kind: 'taken' } | { kind: 'none' }>
function notice(life: Life, tone: 'fault' | 'news', line: string): Stop
function shows(life: Life, hear: (event: Shows) => void): Stop
type Shows = PageEvent<'shows', { helper: boolean }>
function own(): readonly Element[]   // with `fill` and `notice`, what the entry file makes page-capture's seat of

// e2e/screen/hands.ts: for any module's end-to-end test.
function helperScreen(page: Page): Locator   // the lifted screen, in sight only while it shows
function theSwitch(page: Page): Locator      // the switch in sight, on whichever screen shows
```

- `PagePart` is `shell`'s; `Life` and `Stop` are `lifecycle`'s;
  `Result` and `PageEvent` are `types`'.
- The video's place is no name on the list: this module hands it to
  `page-video`'s `place` itself, in a part of its own life.
- A filler's unit test starts the real `screen` with a life first,
  with stand-ins for what jsdom lacks: a dialog's lift, and `ask`.
- The hands give Playwright's locators, and hold this module's
  words for other modules' tests. `helperScreen` is not `own`'s
  element, which is in sight on both screens.

## Data and state

One item of [store](store.md#2-behaviour), added to its list in
slice 2, whole: `screen.look`, version 1, open, saved by `page` and
by `own`. Its value is
`{ actions: 'left' | 'right', share: number, helper: boolean }`: the
side the actions sit on, their share of what the video leaves, from
0 to 1, and whether the helper's screen showed last. Its start is
`{ actions: 'left', share: 0.5, helper: true }`. Until slice 4 the
share stays as it starts. Nothing of a show, a viewer or the chat is
in it (D3, D17).

## Presentation

Every word of this module's own, as the owner settled them in the
second open question, but for the handle's name (Decisions).

| Where | Reads |
|---|---|
| the switch, on the helper's screen | `Whatnot (F2)` |
| the switch, on Whatnot's own screen | `Helper (F2)` |
| the button that swaps the sides | `Swap sides` |
| the notice, as a fault, from a save that failed until the next switch, swap or move | `Not kept: the helper could not save this choice. It holds until this page is loaded again.` |
| to a screen reader alone: the screen, and its areas | `Whatnot-helper`; `Notice`, `Status`, `Video`, `Chat`, `Actions`, `Helper` |
| to a screen reader alone, from slice 4: the video's place, as a handle | `Video. The left and right arrows move it, Enter centres it.` |

The screen is dark, with light text, this module's own of 16 px at
least, and readable contrast; a fault's line stands on red, news on
grey. The focus shows as a bright ring 3 px wide (D18): the video's
stands at its left and its right, on the sides' edges, since the
picture lies over all that is within the place (tried). The mouse is
an open hand over the video and a closed one while it drags. The
place is plain dark while it is empty, and beside a picture of
another shape.

## 4. Acceptance

Proved by end-to-end tests in `e2e/screen/`, on the fake's live
screen in a window 1920 by 950, and by unit tests in `src/screen/`,
in jsdom under the fake clock, on the real `lifecycle`,
`page-health` and `page-video` with stand-ins for a dialog's lift
and for `ask`. The build names each test's file. Slice 2 builds
what holds while the helper's screen shows: lines 1, 3 to 6 and 8,
less their clauses on Whatnot's own screen and on a reload. It puts
no line into `shell`'s list, so that nothing lands without the way
back (D10): its tests start the part, and call `fill` and `notice`,
from a bundle in a world of its own, as
[page-video's](page-video.md#4-acceptance) do, where each ask is
`unanswered`. Slice 3 builds the rest but line 11, puts `screen` on
that list, before `page-capture`'s line, and hands that one its seat
in the same landing; it proves its lines through `shell`'s `loaded`.
Slice 4 builds line 11, with line 8's fault for a move. Slice 2
writes `helperScreen` and slice 3 `theSwitch`, by which this
module's own end-to-end tests find the two. `shots.spec.ts` saves a
picture of the helper's screen with each side, of it with two lines
in the notice, of Whatnot's own screen with the box and, from slice
4, of the video dragged aside.

Once `screen` is on the list, a test presses the fake's own link by
a script ([shell](shell.md#3-interface)): a click does not reach it.

1. On a 1920 by 1080 monitor in a normal Chrome window, everything fits with no scrolling and nothing covers the video. With the helper's screen showing: its box is the window's; neither it nor any area has more to scroll than it shows; each area is where the table of the layout has it and of its size, within a pixel, and no two overlap; the picture of the screen shows the fake's picture at nine points of the video's place, for 1080 by 1920 and 720 by 1280. The same in a window 1280 by 590 and 900 by 480, by the layout's rule. In each of the three, on both screens and after `Swap sides`, with a button 187 px wide that the test put into `stop`: it is 8 px from the window's left edge and foot, within a pixel, Capture is next to it, the box has two rows at most, none cut off, and the switch has the same box on both screens. With `stop` empty, Capture is at the corner. These clauses on the box are slice 3's. In a window 800 by 400 the screen scrolls, and each control is brought into sight by keys alone. Proved by a test of each.
2. One press, or one key, goes to Whatnot's own screen, and one comes back. After a press of the switch on the helper's screen: the picture of the screen shows the fake's page, the `video` bears nothing of the helper's and has the box it had before any placing, the fake's own link takes a press, the switch reads as Presentation has it, `helperScreen` is out of sight, and `theSwitch` is the one switch in sight. After the next press the helper's screen is back, `helperScreen` in sight, with the video in its place. Through both the `video` hears no `pause`, and the fake is asked for no page. The key does the same from each screen, also with the cursor in the fake's chat box, where nothing is typed. The key held for ten repeats, and Enter held on the switch, switch once, and the fake's chat box, which has the focus back, hears none of the repeats; the key with Ctrl, Alt or Shift does nothing. With the cursor within the words of a box that the test put into `chat`, the key pressed twice leaves the words and the cursor as they were, and so does a click on the switch and the key; with the switch held by Enter for the way back, that box has the focus and hears no repeat; with the box taken out meanwhile, the focus is on the switch: from slice 2's bundle. While the helper's screen shows, a press at the point of the fake's link does nothing there, three Escapes change nothing, and the wheel does not move the fake's page. Proved by a test of each.
3. Every control is reached by keyboard alone, with focus that shows (D18). On the helper's screen, Tab reaches each button of the box and a button that the test put into each place, and no element of the fake's; Shift and Tab go back. Each shows a ring at least 3 px wide while it has the focus, and Enter and Space press it. On Whatnot's own screen, Tab reaches the box's buttons. The accessibility check finds nothing in the helper's element, on either screen. After a switch the focus is where Behaviour says. Proved by a test of each.
4. Whatnot's own styles do not change how it looks, and its sizes are in px (L12). With a sheet that the test adds to the fake's page, which sets the root's font size to 10 px and to 30 px, gives every element a colour, a font, a border and a margin marked `!important`, and hides every `div`: each area's box, font size and colour are as without it. Styles handed to `fill` are among the shadow root's sheets and not the page's: by a unit test. `pnpm -s rules` holds the px. Proved by a test of each.
5. Which side the actions sit on is the seller's choice, since it depends on their mouse hand. At first the actions are on the left. After a press of `Swap sides` each side is where the other was, and the box is where it was. Enter held on it swaps once. The side is as it was left after a reload, and after `again`. Where the save gives `failed` or `unanswered`, the sides swap all the same: by a unit test. Proved by a test of each.
6. A feature gets its place, and only its own. `fill` gives each place's element inside the area that the table names, and what a test draws there shows. A second `fill` of a place is answered `taken`, and one before the part has started `none`. After the filler's life has ended the place is empty, its styles are gone, and it can be filled anew. A place that nobody filled shows nothing. Proved by a test of each.
7. The video shows in its place, and the notice says when it cannot. On the fake's live screen the `video` plays in the place. After the fake's `remove` of the video the place is plain, and the notice comes to show `page-health`'s line for the video, word for word; after `restore` the picture is back and the line gone. With that line showing, the place is lower, 9:16, and no line lies over it. Proved by a test of each.
8. The notice shows what it is given, as text. Lines show in the order set, `page-health`'s first, a fault and news each in its tone, and a line that would be markup shows as its own characters and adds no element. A line goes when its function is called and when its life ends. A fault is an alert to a screen reader, news a status. After a save that failed, Presentation's fault shows, and goes at the next switch, swap or move. On Whatnot's own screen the lines show above the box. Proved by a test of each.
9. The screen that was left is the screen that comes. The first time, the helper's screen shows. After a switch to Whatnot's own, a reload shows Whatnot's own screen with the box, and after a switch back, the helper's. Until `store` has answered, Whatnot's own shows; with `unanswered`, `failed` or `denied`, then the helper's, and no line: by a unit test. `shows` tells each switch, at once and once. Proved by a test of each.
10. It leaves with the show's page, and leaves nothing. After the fake's move to the other screen no element of the helper's is in the page and the `video` bears nothing of it; back on the live screen there is one screen again. `own` gives the one element. `page-capture`'s button is in the box on both screens, and its line in the notice. Proved by a test of each.
11. The seller can drag the video left or right, and it stays there (D23). In the window 1920 by 950 the place's middle is the window's at first. A press on the picture that lets go 5 px on moves nothing. After a drag of 200 px to the right, and by the next frame at each step of it, the place and the `video` are 200 px further right and of the size they had, the actions' side is 200 px wider and the chat's 200 px narrower, each within a pixel; the `video` heard no `pause` and no `click`. Dragged as far as the window goes, to either side, the narrower side is 360 wide. A double-click brings it back to the centre. With the focus on the place, reached by Tab, the ring is in sight on both sides of the picture, each arrow moves the place 16 px its way, and Enter centres it. After `Swap sides` each side has the width it had. With the video dragged 100 px from the centre, the window made 1280 by 590 has the sides at the shares they had, within a pixel; dragged 200 px, it has the narrower side 360 wide; in one 900 by 480 a drag moves nothing. Dragged as far to the left as it goes, line 1's clauses on the box hold. The video stands where it was left after a reload and after `again`. A drag of many steps saves once, at its end, and so does a key held down; one that the switch cuts off is saved too, and moves nothing after. Where the save gives `failed` or `unanswered` the video stays where it was put, and Presentation's fault shows until the next move: by a unit test. The accessibility check finds nothing in the place. Proved by a test of each.

## 5. Decisions

Each was taken by a helper, at the design on 2026-12-23 or at a
look since, and each can be undone later. What a person sees and
presses is the owner's, under Open questions, but for those marked
"for review".

| Decision | Why | What else was considered |
|---|---|---|
| The helper's screen is a dialog that Chrome lifts over the page, in the shadow root of one element at the page's root. Nothing in Whatnot's page is changed. Taken, and kept, as the owner answered on 23 December 2026. | Tried: Whatnot's page is then out of a screen reader's sight too, and the video, lifted later, is drawn over it. The way back takes one thing down (D10). | An element fixed over the page: Tab walks on beneath it, unless Whatnot's own elements are marked, which its framework may undo (L1). Whatnot's page hidden by styles: a slip leaves it blank. |
| Escape does not close it, and a close by another hand is a switch. Taken, and kept, as the owner answered on 23 December 2026. | An Escape meant for a feature's box must not change the screen in mid-sale (D1). | Escape as the way out. |
| One box, in the bottom left corner of both screens, holds the switch, `stop` and `tools`. Taken, and kept, as the owner answered on 23 December 2026. | "Stop everything" is in sight at all times (D16), and the way back is in one spot. The owner chose that corner for Capture, as free of Whatnot's. | The box at the actions' foot: it moves with a swap. |
| The notice takes room at the top only while it has a line. Taken, and kept, as the owner answered on 23 December 2026. | Nothing covers the video (D8). | A row kept free all show. A line over the picture. |
| The places are a closed list, each with one filler, which brings its own styles. `run` is the half of the actions' side nearest the video. Taken, and kept, as the owner answered on 23 December 2026. | One module lays out (D8), and the type check refuses a name not listed. D8's "nearest the video" then holds by the layout, on either side. | Features that place themselves. |
| The side and the screen last shown are one item of `store`, saved at each change, and the side is swapped by a button on the screen. Taken, and kept, as the owner answered on 23 December 2026. | `settings` comes in phase 5. A reload in mid-show comes back to the same screen (D1). | The side on the settings page alone. Nothing kept. |
| Keys pressed in the helper's screen are stopped at its element, and the switch's key is heard at the window. Taken, and kept, as the owner answered on 23 December 2026. | A shortcut of Whatnot's must not fire from a box of the helper's. | Letting them through. |
| Proved end to end and by unit tests; the done-check runs both; `depends` gains `types`, `store` and `fake-whatnot`. Slice 2 builds `notice` too, and the screen is first started by slice 3. Taken, and kept, as the owner answered on 23 December 2026. | Layout, focus and the lift are Chromium's alone (tried). `page-capture`'s seat needs `fill` and `notice`. D10 holds at every landing. | The end-to-end tests alone. A screen landed with no way back. |
| `e2e/screen/hands.ts` gives any module's test the helper's screen and the switch. Taken, and kept, as the owner answered on 23 December 2026. | [try-quiet-chat](try-quiet-chat.md#5-decisions) presses the switch: its word, held in another module's test, would keep a slice that changes it from landing. | Each test finding them by role and name: the words in two places. |
| The picture itself is the handle, with no grip drawn: 6 px before it moves, a double-click or Enter for the centre, 16 px to an arrow. Taken, for review, on 2026-12-23. | The owner's word is that the window itself can "be dragged". Tried: the place heard the press, the drag and the double-click, and the `video` neither paused nor heard a click. It takes no width of the sides, and one handle serves mouse and keys (D18). | A grip or a bar at the video's edge: thin to hit in mid-sale (D1), and a strip off both sides. |
| Each side is 360 wide at least. Where the box's buttons need it they take two rows. Taken, for review, on 2026-12-23. | Tried: in a side 315 wide, the narrowest there is, two rows held them. A filler that needs more says so in its design. | A least width for each side. |
| The actions' share is what is kept, and `Swap sides` takes each side's width along. Taken, for review, on 2026-12-23. | The seller made the chat or the actions wide, not the left or the right. A share fits any window. | The video's place in px: wrong in the next window. The video left where it is at a swap: the widths change owners. |
| The handle is a separator with its share as its value, named as Presentation has it. Taken, for review, on 2026-12-23. | It is the role for what divides two areas and moves. | A slider. |
| The box's order is `stop`, `tools`, the switch, `Swap sides`, and a second row goes above the first. The rows break alike on both screens. Taken, for review, on 2026-12-23. | [stop-all](stop-all.md#presentation) asks for it: the hand finds "Stop everything" in one spot without looking (D16). Tried: so it does in each window, with Capture in the lowest tenth, as [its line 9](page-capture.md#4-acceptance) asks. | The switch first and the second row below: in a smaller window "Stop everything" then stands elsewhere. |
| A held key switches or swaps once, and its repeats are kept from Whatnot's page. The key with another held is not the switch's. Taken, for review, on 2026-12-23. | Tried: the screens would flicker in mid-sale (D1), and an Enter held on the switch sent the draft in the page's box nine times, the focus being back there. Held back, none. | Each repeat a press. |
| Back on the helper's screen, the cursor is in the box the seller was typing in; else the focus is on the switch. Taken, for review, on 2026-12-23. | `chat-box` keeps a half-written line through the switch. On the switch, the Enter meant to send it would leave the screen again. | Always the switch, as it was. The focus back on any control: a press by habit could then start an auction (D16). |
| A place that grows with what it holds takes the room from `chat`. Taken, for review, on 2026-12-23. | Tried with `write` at its highest, in each window of line 1, on either side: `questions` stood still, and `chat` had 90 px left at the least. Only in the smallest, over the corner's box and under a notice at its highest, was the room 16 px short. | A share from each: what is under the hand moves. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D8 for the layout,
  D23 for the video's moving, D10 for the way back, D16 for "Stop
  everything", D18, D1, D15.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L12, L13.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  the notice, and `shots.spec.ts`.
- [page-video.md](page-video.md): `place`, `hear`, what "lifted"
  and "undone" mean. [page-health.md](page-health.md): `health`,
  and the line under its Presentation.
  [lifecycle.md](lifecycle.md): a life and its parts, `listen`.
  [shell.md](shell.md): the list of the page's parts, `loaded`.
  [store.md](store.md): an item's line, `askRead`, `askSave`.
- [page-capture.md](page-capture.md#3-interface): `FindSeat` and
  `Seat`, which slice 3 hands over in
  [content.ts](../../src/entrypoints/content.ts), a sensitive path;
  `scrub` and its `own`.
- [try-quiet-chat.md](try-quiet-chat.md): the walkthrough that the
  hands are for. [chat-box.md](chat-box.md): the place `write`.
- [fake-whatnot.md](fake-whatnot.md): the live screen, `remove` and
  `restore`, the two addresses.
- [eslint.config.js](../../eslint.config.js): what `src/screen/`
  may name. [rules.mjs](../../tools/checks/rules.mjs): no `rem`.
- [idea.md](../sources/idea.md),
  [sketch-note.md](../sources/sketch-note.md),
  [video-drag-note.md](../sources/video-drag-note.md): the owner's
  words.

## 7. Open questions

### Is this the right layout for the helper's screen? In the middle: what is on sale, in a block 120 px high, and under it your video at the full height that is left, which is 467 by 830 on a 1920 by 1080 monitor. On the right: the actions, with "Run next" filling the half nearest the video, and the host's buttons in a strip along the bottom. On the left: the chat, and under it the questions. In the bottom left corner, on the helper's screen and on Whatnot's own alike: the button that switches between the two, "Capture", and later "Stop everything"; on the helper's screen also "Swap sides". Dark, with light text. A message of the helper's shows in a band across the top, only while there is one, and the video is a little smaller for as long. On Whatnot's own screen such a message shows above the corner's buttons, up to 480 px wide.

Decided: Both 2 and 3: the actions on the left and the chat on the right
  to begin with, and the video at the full height of the window, 534 by
  950, with the block of what is on sale at the top of the actions side
  and each side 67 px narrower. The rest of the layout is as the
  question has it, by the owner, 23 December 2026.

The figures for each area, and what happens in a smaller window, are
under "The layout".

- Yes, this layout (recommended): it follows what you settled after
  trying the sketch: the video in the middle, what is on sale above
  it, the actions on one side, the chat on the other. New here, and
  the builders' own: the figures, the actions on the right to begin
  with, the corner with its buttons, and the band for messages.
  Nothing of the helper's ever lies over the video. One press of
  "Swap sides" puts the actions on the left and the chat on the
  right, and it is remembered.
- Yes, but start with the actions on the left and the chat on the
  right: for a mouse in the left hand. "Swap sides" still changes it.
- Yes, but the video at the full height of the window, 534 by 950:
  the block of what is on sale then sits at the top of the actions'
  side and no longer above the video, and each side is 67 px
  narrower.
- Another layout: answer in your own words with what should sit
  where.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Are these the right words on the helper's screen? On the button that leaves it: "Whatnot's screen (F2)". On the button that comes back to it: "Helper's screen (F2)". On the button that puts the actions on the other side: "Swap sides". When a choice of yours could not be saved: "Not kept: the helper could not save this choice. It holds until this page is loaded again." And what a screen reader says: "Whatnot-helper" for the screen, and "Notice", "Status", "Video", "Chat", "Actions", "Helper" for its parts.

Decided: Yes, but shorter buttons, by the owner, 23 December 2026.

The key in the two buttons is the one the next question settles.

- Yes, these words (recommended): each button says where it takes
  you and shows its key, so the way back to Whatnot's own screen is
  never a guess while live. The fault's line says what did not
  happen, and that your choice still holds for now.
- Yes, but shorter buttons: "Whatnot (F2)" and "Helper (F2)". Less
  to read, and a little less plain.
- Other words: answer in your own words, with the button or the line
  and what it should say.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Which key should switch between the helper's screen and Whatnot's own? One press of it goes to Whatnot's screen and one comes back. It works on both screens, also while you are typing in a box.

Decided: F2, by the owner, 23 December 2026.

- F2 (recommended): Chrome uses it for nothing, and it types
  nothing, so it is safe while you type in the chat. If one of your
  OBS hotkeys is F2, pick another.
- F8: also free in Chrome.
- F9: also free in Chrome.
- Another key: answer in your own words with the key. A key that
  types a letter would not work while you type in a box.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When you open a show's page, which screen should you see first?

Decided: The one you used last, by the owner, 23 December 2026.

- The one you used last (recommended): after a reload in the middle
  of a show you are back on the helper's screen without a press.
  After a show that you ended on Whatnot's own screen, the next
  show's page opens on Whatnot's, where you start it, and one press
  brings the helper. The very first time, the helper's screen
  shows.
- Always the helper's screen: one press takes you to Whatnot's own
  whenever you need it, as before a show starts.
- Always Whatnot's own screen: the helper's shows only once you
  press "Helper's screen", also after a reload in mid-show.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### When the helper cannot find something on Whatnot's page, as the video or the chat, should it stay on its own screen or switch to Whatnot's by itself? As designed it stays, and the band across the top reads, for the video: "Off: the video. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it."

Decided: Stay, and say so, by the owner, 23 December 2026.

- Stay, and say so (recommended): the line names what is off, and
  you press "Whatnot's screen" when it suits you. Nothing changes
  under your hand in the middle of a sale, and the parts that still
  work stay in sight.
- Switch to Whatnot's own screen by itself when the video is off,
  and stay for the rest: without the picture the helper's screen is
  of little use. The line still says why.
- Switch to Whatnot's own screen by itself when anything is off:
  the safest, and the screen may change while you are about to
  press something.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of screen (2026-12-23).** What the doc gives as
tried was tried outside the repository in Chromium 159, here on a
made-up page with the hostile styles of line 4.

affects: page-capture

**The looks since (2026-12-23).** `hands.ts`; `page-capture`'s seat;
the video's moving (D23), tried on the built helper with a rough
`screen`, but for a drag under a line in the notice.

affects: shell, page-capture, store

**The look after stop-all 1 (2026-12-23).** The box's order and the
held key, tried on a rough box. Not tried: the font of the
owner's computer.

affects: try-quiet-chat

**The look after chat-box 1 (2026-12-23).** The last two decisions,
tried on a rough lifted screen. Not tried: the real `screen`.
