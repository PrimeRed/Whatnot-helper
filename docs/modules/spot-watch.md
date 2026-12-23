---
module: spot-watch
state: stub
kind: feature
phase: 7
order: 5
depends: [obs-link, ai-vision, video-cards, page-post, screen]
files: [src/spot-watch/**, e2e/spot-watch/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/spot-watch/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of spot-watch", size: S, state: todo}
  - {id: 2, kind: build, title: "one press: the picture, the answer, the blurb to confirm", size: M, state: todo}
  - {id: 3, kind: build, title: "the confirmed blurb shown to viewers", size: S, state: todo}
---

# spot-watch: one press: the watch recognised, a blurb to confirm

## 1. Purpose

"it would also be cool if it could recognize the watch i am holding at a button press and pin a blurb about it". One press takes a picture from the camera, asks the AI what watch it is, and shows the seller a short blurb to confirm. Only a confirmed blurb reaches viewers, as a chat post or a card on the video, since recognition is sometimes wrong (L8).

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

1. One press shows the seller a blurb within a few seconds, or says it could not tell.
2. Nothing reaches viewers until the seller confirms, and the seller can change the words first.
3. A confirmed blurb is shown as the seller chose: in chat, on the video, or both.
4. Each press costs well under a cent (D2), and the seller can see how many were made.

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
