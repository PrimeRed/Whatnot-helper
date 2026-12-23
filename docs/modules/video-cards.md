---
module: video-cards
state: stub
kind: feature
phase: 7
order: 4
depends: [obs-link]
files: [src/video-cards/**, e2e/video-cards/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/video-cards/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of video-cards", size: S, state: todo}
  - {id: 2, kind: build, title: "showing and taking away a card", size: M, state: todo}
---

# video-cards: a card on the video through OBS

## 1. Purpose

Shows a card on the stream's picture through OBS, such as a watch's blurb, since Whatnot has no pinned chat messages (L10). It shows only what the seller confirmed (D15), and takes the card away again.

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

1. A confirmed text appears as a card on the video, inside the part of the picture Whatnot leaves free.
2. The card goes away after its time, or at a press.
3. It works with a vertical picture of both sizes.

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
