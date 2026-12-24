---
module: page-video
state: built
approved: 2026-12-23
kind: page-reader
phase: 2
order: 3
depends: [types, lifecycle, page-health, fake-whatnot, fake-from-capture]
files: [src/page-video/**, e2e/page-video/**]
sources: [docs/sources/sketch-note.md]
connectors: []
done_check: "pnpm -s unit src/page-video/ && pnpm -s e2e e2e/page-video/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-video", size: S, state: landed}
  - {id: 2, kind: build, title: "finding the video and placing it", size: M, state: landed}
---

# page-video: Whatnot's own video, placed in the helper's screen

## 1. Purpose

Places Whatnot's own video picture in the centre of the helper's screen, whole and uncovered: "the video feed is 1080p or 720p vertical". It moves Whatnot's own player and never copies or records the picture.

## 2. Behaviour

A library in the page's script, which `screen` calls. It has no
words of its own, keeps nothing and sends nothing.

**The place** is an element of the helper's own that `screen` hands
it: where the picture is to show. **The picture** is the one `video`
element of Whatnot's page that has a picture: whose own width and
height, as Chrome gives them, are not 0. Whatnot's page holds two
`video`s, and a copy does not say which of them plays (Decisions).
One without a picture counts for nothing. With no `video` that has
one, and with two that have, there is none: nothing here picks one
(L1). The picture alone shows, with nothing that Whatnot draws on it
(first open question).

**A placing** is one call of `place`, and stands for as long as its
life does. It sets a need for the part `video` with
[page-health](page-health.md#2-behaviour), which looks for the
picture and says when it is lost and when it is back.

| The picture | On the page | `hear` is told |
|---|---|---|
| is not found | Nothing of this module's. After five seconds of that, `page-health`'s line names the video (Presentation) | not placed |
| is found once | Lifted into the place, as below | placed, with the picture's own width and height, neither of them 0 |
| is lost, or becomes another element | The placing of the old element is undone, first. A new one is lifted as soon as it is found: within a second, with no reload | not placed, then placed |

A `video` that stays in the page and gets its picture, or loses it,
as when Whatnot's player empties it, does so with no word of the page:
it is found, or lost, within a second. One whose stream has ended
keeps its last picture, and its place (tried).

**Lifted** means that Chrome draws the `video` above everything on
the page, the helper's screen among it, with its box the place's
box. The element stays where it is in Whatnot's page, the same child
of the same parent, and plays on: nothing is loaded, paused or
started. On Whatnot's page this module changes two things and no
other:

- on the `video`, two attributes: `popover="manual"`, by which
  Chrome lifts it into its top layer, and the mark
  `data-whatnot-helper-video`;
- among the page's sheets of styles, one of the helper's own, which
  holds for the marked element alone: its box, in px (L12), that the
  picture is shown whole in it and centred, never cut, stretched,
  turned or faded, and that it takes no press. Where the place has
  another shape than the picture, the place itself shows beside it.
  It wins over every style of Whatnot's but one marked `!important`
  in the element's own `style` or in a cascade layer of the page's.

It writes nothing into the element's `style`, adds no element, and
moves none. A press in the place reaches the place, not Whatnot's
`video`: on the bare picture it would do whatever Whatnot's page
does with one, as pause it, with nothing in sight to say so (D1).
Neither attribute hides anything (D5, D16): Whatnot's page can see
both, and the `toggle` event that Chrome sends.

**It holds the place.** Before each frame it looks whether the
`video` is lifted and its box the place's, to half a pixel. When the
place's box changes, by the window's size or by `screen`'s own
layout, the picture's box is the place's again by the next frame. So
is the lift: where another hand ends it while the element stays, or
takes an attribute or the sheet away, the `video` is lifted again by
the next frame. Chrome ends a lift with no word when Whatnot's page
moves the element within itself, and the `video` is then not drawn
at all (tried). Where it cannot be lifted again, as while
Whatnot's page hides what the element is in, the placing of that
element is undone, `hear` is told not placed, and the error is
handed to the browser as an uncaught one of the script's own world,
once. It is tried again each second, and `hear` is told placed when
it holds.
`page-health` still has the part whole then, and no line says so
(`docs/QUEUE.md`).

**Undone** means: the lift ended, both attributes gone, the sheet
gone. The `video` is then as Whatnot's page has it, at the box that
Whatnot's own styles give it, still playing. A placing is undone
when its life ends: at `screen`'s word, as for Whatnot's own screen
(D10); when Whatnot's page moves on; and within a second of the
extension's reload ([lifecycle.md](lifecycle.md#2-behaviour)).

**A lift that does not hold.** Where the `video` bears a `popover`
of Whatnot's own, where Chrome refuses the lift, or where the
picture's box does not come to be the place's, the placing is undone
at once and the fault is thrown out of `each`: `page-health` then
has the part not whole, hands the error on once, and names the video
after five seconds. It is not tried again on that element.

**What it tells.** `hear` is called at once, within `place`, and
then at each change: whether the picture stands in the place, and
its own width and height in its own pixels, as 1080 and 1920, which
are 0 while there is none. It is plain data
([types.md](types.md#2-behaviour)), with no element and no word of
Whatnot's page in it (D15). It is not called once the placing has
ended. What it throws is handed to the browser as an uncaught error,
and the picture keeps its place.

**One at a time.** A call while a placing stands is answered
`taken`, and sets nothing. On a life that is over, `place` sets
nothing either.

**What it never does.** It reads of the picture its two sizes and
its box, and no pixel: it draws it nowhere else, records nothing,
and opens no second player. It touches no sound.

**What it leaves to others.**

- The place: where it is, its 9:16 shape, what it shows while empty
  and beside the picture, and keeping the helper's own things off
  it, a dialog that the helper lifts later among them: `screen`'s
  (D8). When to place and when to give way: `screen`'s (D10).
- The line, its words and its five seconds: `page-health`'s. Where
  it shows: `screen`'s.
- A picture that Whatnot plays inside a frame, or two `video`s that
  have a picture at one time, as a guest's beside the seller's may be:
  nothing is found, and the part is off. A design's to mend, once a
  show has it.
- Cards on the stream's picture: `video-cards`, through OBS.

## 3. Interface

Its face is [src/page-video/index.ts](../../src/page-video/index.ts).
It exports `place` and, as a type, `Video`, both of
[place.ts](../../src/page-video/place.ts).

```ts
function place(
  life: Life,
  into: Element,
  hear: (event: Video) => void,
): Result<Stop, { kind: 'taken' }>

type Video = PageEvent<'video', { placed: boolean; wide: number; high: number }>
```

- `Life` and `Stop` are `lifecycle`'s; `Result` and `PageEvent` are
  `types`'. The function given back ends the placing; so does the
  life's end.
- `into` is an element of the helper's own, in its shadow root or
  out of it. This module reads its box and changes nothing of it.
- It has no line in `shell`'s list of the page's parts: `screen` is
  on that list, and calls `place` with a part of its own life.
- Its part with `page-health` is `video`, which that list has
  already. The finder gives, under the name `picture`, every `video`
  of the page it is handed that has a picture.
- A unit test of another module that calls `place` uses the real
  module, and gives stand-ins for the lift, which jsdom lacks, and for
  the picture's sizes, which are always 0 there.

## Presentation

A person sees of this module the picture in its place, and reads no
word of its own. While the video is off they read `page-health`'s
line, in `screen`'s notice, as
[its doc](page-health.md#presentation) has it and asks it of the
owner: `Off: the video. The helper cannot find what it needs for it
on Whatnot's page. Use Whatnot's own screen for it.` It reads the
same where the page has no picture yet, as the owner settled in the
second open question.

## 4. Acceptance

Lines 1 to 6 are proved end to end in `e2e/page-video/`, in
Playwright's own Chromium with no extension loaded, behind
`nowhere`, on the fake's live screen, which line 6 has drawn from
the project's own make. No part of the helper calls
`place` before `screen` is built, so the test does: it has Vite
bundle [trial.ts](../../e2e/page-video/trial.ts), which imports
`@/page-video`, `@/lifecycle` and, to have the part looked for at
once, `@/page-health`, and runs the bundle in a world of its own, as
an extension's script has one, made through Chrome's debugging
protocol ([with-video.ts](../../e2e/page-video/with-video.ts)). The place is an element that the test puts into
an open shadow root at the page's root, fixed, at the highest
`z-index`, in a loud colour, as `screen`'s host will lie. Lines 7
to 9 are proved by unit tests in `src/page-video/`, in jsdom under
the fake clock, on the real `lifecycle` and `page-health`, with
stand-ins for what jsdom lacks: the lift, a box and the picture's
sizes. That the built helper places the video is proved where `screen`
first calls `place` (`docs/QUEUE.md`).

1. The video shows in the helper's screen at its full height, in its 9:16 shape, for both 1080 by 1920 and 720 by 1280. With the fake's picture at each size, in a window 1920 wide and 950 high, and a place of the window's height and 9:16 of it wide: the `video`'s box is the place's box, to the pixel, and `hear` was told placed, with 1080 and 1920, or 720 and 1280. A picture of the screen that the test takes shows the fake's picture at each of nine points of the place, and the place's colour at none. In a place 300 wide and 950 high the box is the place's, the picture is whole and 9:16 in its middle, and the place's colour shows above and below it. Proved by a test of each, in `e2e/page-video/placed.spec.ts`.
2. The picture is Whatnot's own player, moved: it keeps playing, and nothing of the helper's is drawn over it. From before the placing to after it the `video` is the same element, the same child of the same parent; an observer of the test's own on the page's root, for elements, attributes and texts, sees the two attributes set on it and nothing else; and the page's own world sees one sheet more. The `video` hears no `pause` and no `emptied`, is not paused, and its time moves on. With an element of the test's laid over the place at the highest `z-index`, the picture of the screen still shows the fake's picture at the nine points. A press in the place is heard by the place and not by the `video`. Proved by a test of each, in `e2e/page-video/placed.spec.ts`.
3. Back on Whatnot's own screen, the video is where Whatnot had it. After the function that `place` gave back is called: the `video` bears the attributes it bore before and no other, the page's own world has the sheets it had, the `video`'s box is the box it had before the placing, to the pixel, and it plays on with no `pause` heard. The same after the life has ended. After the fake's move to the other screen nothing of the module's is on the page, and back on the live screen a new placing lifts the new `video`. Proved by a test of each, in `e2e/page-video/back.spec.ts`.
4. It holds the place. With the window made 1280 by 720, with the place made narrower, and with the place moved and not resized: the `video`'s box is the place's again, to the pixel, which the test waits to see. After the test moves the `video` to another parent in the page, after it ends the lift from the page's own world, and after it takes the `popover` attribute away there: the `video` is lifted again, at the place's box, which the test waits to see. While the page hides what the `video` is in, `hear` is told not placed and the `video` is as it was; when that shows again it is lifted again. Proved by a test of each, in `e2e/page-video/holds.spec.ts`.
5. When the video cannot be found it places nothing, and it comes back without a reload. After the fake's `remove` of the video: `hear` is told not placed. After `restore`: the new `video` is lifted and plays, `hear` is told placed, and the fake was asked for no page. With a second `video` put into the page: nothing changes while it has no picture; once it plays the fake's picture too, `hear` is told not placed, and neither bears an attribute of the helper's. After the one `video` is emptied, by its stream taken from it: the same; and once it has the stream again it is lifted again. After the stream's tracks are stopped the `video` stays lifted, and `hear` is told nothing. A `video` that bears a `popover` of the page's own is left as it is. A `video` with a width in its own `style` is lifted all the same; so is one that a rule of the page's own, marked `!important`, gives another width and look, and the picture shows as it is; one whose `style` holds a width marked `!important` is not, and bears nothing of the helper's after. Proved by a test of each, in `e2e/page-video/lost.spec.ts`.
6. It finds the video of Whatnot's real page. On the fake drawn from the project's own make, which holds Whatnot's two `video`s and plays the picture in the first: that one is lifted and playing, and the other bears nothing of the helper's. With the picture taken from the first and played in the second, the second is lifted and playing, and the first bears nothing. Proved by a test of each, in `e2e/page-video/own-page.spec.ts`. That it is so on a real show is the owner's try that ends phase 2. By hand.
7. It tells what stands, as plain data. With one `video` that has a picture, `hear` is called within `place`, placed, with the picture's sizes; with no `video`, and with one whose sizes are 0, not placed, with 0 and 0. When the picture's size changes, `hear` is told the new one; when it comes to be 0, not placed, within a second and never placed with a 0. A `video` that gets its sizes with no change of the page is lifted within a second. With no `video`, `health` hears the part `video` off once the clock has moved five seconds. When the `video` is taken out and another put in, `hear` is told not placed, then placed, and the old element bears nothing of the helper's before the new one is lifted. What `hear` is handed comes back the same from a structured clone. Proved by a test of each, in `src/page-video/told.test.ts`.
8. A lift that does not hold is undone, and said. Where the stand-in refuses the lift, and where the box it gives is not the place's: the `video` bears neither attribute, the page has no sheet of the helper's, `hear` is told not placed, `whole` says no for `video`, the error reaches the `error` event of the script's own world, once, and `health` hears the part off at five seconds. The same for a `video` that bears a `popover` of the page's own, which keeps it. Where a lift that has ended is refused when made again: neither attribute, no sheet, `hear` is told not placed, and the error reaches that event, once; within a second of its being refused no longer it is lifted again. Where another hand ends the lift, takes an attribute or the sheet away, or the place moves, it is lifted at the place's box by the next frame. A second `place` while one stands is answered `taken` and changes nothing; after the first has ended, a new one is placed. On a life that is over `place` sets nothing and calls nothing. Proved by a test of each, in `src/page-video/holds.test.ts`.
9. It leaves with its life, and leaves nothing. After the function it gave back is called, and after the life has ended: the `video` bears neither attribute, the page has no sheet of the helper's, `hear` is not called again though the page changes and the clock moves a minute, no finder is called, and nothing of the module's is set in `lifecycle`. Proved by a test of each, in `src/page-video/leaves.test.ts`.

## 5. Decisions

Each was taken by a helper, at the design on 2026-12-23, or at a look
or the build where the row gives another day, and each can be undone later. What
the place shows of Whatnot's player, that a press on the picture does
nothing, and what is said where the page has no picture, are not
among them: those are the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| The `video` is lifted into Chrome's top layer where it stands, and never leaves its place in Whatnot's page. Taken, and kept, as the owner answered on 23 December 2026. | Tried: lifted, it played on with no `pause`, lay above an element at the highest `z-index`, and a page drawn by React made it anew and took it out with no error. The top layer is above every `z-index` and outside whatever clips or shifts its parents, of which no builder knows anything (L5). Chrome has it since version 114. | Moving the element into the helper's screen: it played on, and the page went blank with an uncaught error when React next took it out, or put an element before it (tried, D10). Fixed in place at a high `z-index`: inside a parent that clips and shifts, it was drawn under the helper's screen at all nine points (tried). A second `video` fed from the first: a copy of the picture, which the Purpose rules out. |
| Its box and fit come from one sheet of the helper's, which the page adopts, for the marked element alone. Nothing is written into its `style`. Taken, and kept, as the owner answered on 23 December 2026. | Tried on a page drawn by React: it drew the `video` again with another width in its `style`, and the box held. Undoing is two attributes and one sheet, with no value of Whatnot's to remember and put back. The sheet adds no element to Whatnot's page. | Its `style` written with each value marked `!important`: the framework's next write of a value takes ours away. A `style` element: one more element in a page that is not ours. |
| The picture is the page's one `video` that has a picture. Taken, for review, on 2026-12-24, in place of "the page's one `video`, known by its name", which the owner had kept. | Each of the owner's eleven copies holds [two](../../fakes/captured/outline.txt): one with `aria-hidden`, a picture and canvases beside it, under what Whatnot draws over the picture; and after that one with a label, beside an `audio`. A copy keeps neither a picture nor a size, so none says which one plays. That a `video` has a picture is what a seller sees of it, and no guess about Whatnot's page; whichever of the two it is, it is found, also after Whatnot changes its attributes (L1). Two that fit are none: `page-health`'s rule, and its line tells the seller. | The one with `aria-hidden`, by its place under what Whatnot draws, as the fake's map takes it: likely, but should it be the other, an empty box is lifted and nothing says so. That one where both have a picture: a guess about what the other is, which the owner's try can settle. Shape, size on the page, or whether it plays: a seller's picture need not be upright, and a paused one is still the picture. |
| `screen` hands the place, the picture fills it whole, and `hear` gives the picture's own size. Taken, and kept, as the owner answered on 23 December 2026. | One module lays out (D8): this one makes no shape of its own, and line 1 holds for any picture, a wide one too. By the size `screen` can tell that a picture is there, and its shape. | A 9:16 box made here: two modules laying out one screen. |
| A lift that does not hold is undone and thrown from `each`. One placing stands at a time. Taken, and kept, as the owner answered on 23 December 2026. | It is `page-health`'s one way to a part that is off, with its line (L18): a picture left under the helper's screen would be the silent break (L1). Two placings of one element would each undo the other's. | Leaving it lifted wrongly. The later call taking the picture over. |
| Proved on Chromium by tests of its own, with no extension; the done-check runs them, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, and kept, as the owner answered on 23 December 2026. | jsdom has no layout, no top layer and no playing picture (tried), and lines 1 to 3 are those. Vite, on the list (D19), bundled a module with its imports in 0.2 s, and it ran in a world of its own (tried). The project's own make holds Whatnot's `video`s as the copies show them, so that it is not built on a guess, and a later copy that loses them fails this module's own test (L1). | Unit tests alone, and Chromium left to `screen`: a module called built with its three first lines unproved. A part of the test's own on `shell`'s list. |
| Before each frame it looks whether the lift and the box stand, through `lifecycle`'s `frame`. Taken at the build on 2026-12-24, for review. | No word comes when a place is moved and not resized, when the page moves the element, or when its sheets are set anew: one look finds them all. It reads two boxes and changes nothing while they agree, and a tab out of sight draws no frame. | The resize observer that the design named: it hears a new size alone, so the look would be needed beside it. |
| The sheet's rules stand in a cascade layer of their own, each marked `!important`. Taken at the build on 2026-12-24, for review. | A rule of Whatnot's own marked `!important`, however closely it names the `video`, then does not turn the part off (`lost.spec.ts`). | The same rules in no layer: the page's rule that names the element more closely wins, and the lift is undone. |
| A lift that held once, and is refused when made again, is tried again each second. Taken at the build on 2026-12-24, for review. | `page-health` has the part whole then, and calls `each` no more: a parent that Whatnot's page hid for a moment would leave the place empty until the next placing (tried). | Giving the element up. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D8 for the video's
  place in the screen, D10 for Whatnot's own screen, D5 and D16 for
  why nothing hides.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5, L12
  and L18.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and what a `page-*` module may use.
- [page-health.md](page-health.md): `need`, `whole`, `health`, the
  life that `each` gets, what a throw does, and Presentation's line.
  [lifecycle.md](lifecycle.md): a life, `sized`, `frame`, `listen`,
  `atEnd`. [types.md](types.md): a result and an event.
- [screen.md](screen.md): the caller, and the place.
  [video-cards.md](video-cards.md): cards on the stream's picture.
- [fake-whatnot.md](fake-whatnot.md): the `video` part, `picture`,
  `remove` and `restore`, the two screens, a make, `nowhere`.
  [fake-from-capture.md](fake-from-capture.md): "The outline", and
  `fakes/captured/make.json`;
  [outline.txt](../../fakes/captured/outline.txt) shows the two
  `video`s where they stand.
  [page-capture.md](page-capture.md): what a copy keeps of a
  `video`, and that it leaves out both of this module's attributes.
- [eslint.config.js](../../eslint.config.js): what a `page-*` module
  may name. [playwright.config.ts](../../playwright.config.ts): one
  worker, no second try.
- [sketch-note.md](../sources/sketch-note.md): the owner's one
  sentence on the video, from the try of the first sketch.
- [place.ts](../../src/page-video/place.ts): a placing, and what it
  tells. [picture.ts](../../src/page-video/picture.ts): which `video`
  is the picture. [lift.ts](../../src/page-video/lift.ts): the two
  attributes, the sheet and their undoing.
- [with-video.ts](../../e2e/page-video/with-video.ts): the pattern
  for an end-to-end test of a reader that no built part calls yet.

## 7. Open questions

### In the middle of the helper's screen, should your video show as the picture alone, or with whatever Whatnot itself draws on top of its video?

Decided: The picture alone, by the owner, 23 December 2026.

- The picture alone (recommended): the whole picture with nothing
  on it, neither Whatnot's nor the helper's, and a press on it does
  nothing. What Whatnot puts on its video, as buttons or numbers,
  stays on Whatnot's own screen, one press away. It is also the
  surest to keep working when Whatnot changes its page: the helper
  finds the video by the one thing that does not change, that it is
  a video.
- With what Whatnot draws on it: the video as on Whatnot's page,
  with Whatnot's own buttons and numbers on the picture, which work
  as they do there. They cover part of the picture. The helper then
  has to find the frame around the video, which it knows only from
  your saved copies, and which breaks more easily when Whatnot
  changes its page.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When Whatnot's page has no video on it, as it may be before OBS sends your picture, what should the helper's screen do? As designed, the middle stays empty, and after five seconds the helper's notice reads: "Off: the video. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it." The line goes by itself when the picture comes.

Decided: Say so, the same way as for any part it cannot find, by the
  owner, 23 December 2026.

- Say so, the same way as for any part it cannot find (recommended):
  the helper cannot tell "no picture yet" from "Whatnot changed its
  page", so it says the same for both, and never stays silent about
  a break. Before OBS sends, you read the line for a while with
  nothing wrong.
- Say nothing until the first picture of a show: the middle stays
  empty and no line shows until a picture has been there once. After
  that a missing video is told as above. Should Whatnot change its
  page so that the helper never finds the video, you see an empty
  middle and no word why.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-24, in one build slice after the design of
2026-12-23 and a look of 2026-12-24. What the three settled is in the
sections above. The end-to-end tests passed on Chromium 159 and on
153, which CI runs.
