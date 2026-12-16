---
module: screen
state: stub
kind: screen
phase: 2
order: 4
depends: [shell, lifecycle, page-video, page-health]
files: [src/screen/**, e2e/screen/**]
sources: [docs/sources/idea.md, docs/sources/sketch-note.md]
connectors: []
done_check: "pnpm -s e2e e2e/screen/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of screen", size: S, state: todo}
  - {id: 2, kind: build, title: "the layout round the vertical video, with its places", size: M, state: todo}
  - {id: 3, kind: build, title: "the notice line and the way back to Whatnot's own screen", size: S, state: todo}
---

# screen: the helper's whole screen

## 1. Purpose

"I need a new interface to my whatnot streams- the interface is cluttered with things I dont use". The whole screen that replaces Whatnot's seller screen on a landscape computer monitor (D8): the vertical video full height in the centre, a status block above it, the actions on one side with the biggest nearest the video, the chat on the other, the host's strip. It gives each feature its place and a notice line, and keeps Whatnot's own screen one press away (D10). It holds no feature itself, and ending a show stays on Whatnot's screen.

## 2. Behaviour

Not designed yet. This section will say what the module does, as
someone outside would see it: a state table for anything
interactive, operations as input and output for a service or
library.

## 3. Interface

Not designed yet. This section will give its public surface in prose
and signatures. It links to the source and does not copy it.

## 4. Acceptance

Draft. The design makes each line observable and says how it is
proved: a test, a trial, or by hand.

1. On a 1920 by 1080 monitor in a normal Chrome window, everything fits with no scrolling and nothing covers the video.
2. One press, or one key, goes to Whatnot's own screen, and one comes back.
3. Every control is reached by keyboard alone, with focus that shows (D18).
4. Whatnot's own styles do not change how it looks, and its sizes are in px (L12).
5. Which side the actions sit on is the seller's choice, since it depends on their mouse hand.

## 5. Decisions

Not designed yet. This section will be a table: the decision, why,
and what else was considered. A decision that is replaced is marked
superseded, never rewritten.

## 6. Map

Not designed yet. This section will say where to look when the need
arises, and what each place is good for: a document and section, a
shelf file, a source file, the built module to take the pattern
from. Paths are relative to this doc.

## 7. Open questions

Not designed yet. Each question here will be ready to tap: two to
four answers with the recommended one first and its reason, whether
it blocks the build, whether it can be undone later, and who
answers.

## 8. Built

Nothing yet. Each slice will leave one short entry: what landed,
what the build settled that the design had not, the measured
figures, and `affects:` any other module whose ground it changed.
