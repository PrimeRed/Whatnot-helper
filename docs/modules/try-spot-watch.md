---
module: try-spot-watch
state: stub
kind: walkthrough
phase: 7
order: 6
depends: [obs-link, obs-panel, ai-vision, video-cards, spot-watch]
files: [e2e/try-spot-watch/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-spot-watch/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-spot-watch", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-spot-watch: the seventh phase, walked through

## 1. Purpose

One test that spots a watch and presses an OBS button, against a fake OBS and a fake AI.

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

1. "Spot watch" shows a blurb to confirm, and nothing is shown to viewers before.
2. Confirmed, the blurb is shown as a card on the video.
3. A button of the OBS panel changes the fake OBS's scene.
4. By hand, the owner: the same with their own OBS, key and a watch in hand.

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
