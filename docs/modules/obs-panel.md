---
module: obs-panel
state: stub
kind: feature
phase: 6
order: 2
depends: [obs-link, screen, settings, store]
files: [src/obs-panel/**, e2e/obs-panel/**]
sources: [docs/sources/obs-panel-note.md]
connectors: []
done_check: "pnpm -s unit src/obs-panel/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of obs-panel", size: S, state: todo}
  - {id: 2, kind: build, title: "the buttons, each doing its one thing in OBS", size: M, state: todo}
  - {id: 3, kind: build, title: "setting the panel up", size: M, state: todo}
---

# obs-panel: a small panel of OBS controls the seller sets up

## 1. Purpose

"a small OBS control panel I can configure". A few buttons in the helper's screen that each do one thing in OBS, such as changing the scene or showing and hiding a source, chosen and named by the seller. It is not a copy of OBS: a few buttons, the seller's own.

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

1. The seller adds a button, picks what it does in OBS from what their OBS has, and names it.
2. A press does that one thing in OBS, and the button shows the state OBS is in.
3. The seller changes, moves and removes buttons.
4. With OBS not connected, the panel says so and its buttons do nothing.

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
