---
module: givvy-loop
state: stub
kind: feature
phase: 5
order: 6
depends: [page-givvy, schedules, risk-switches, screen, stop-all]
files: [src/givvy-loop/**, e2e/givvy-loop/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/givvy-loop/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of givvy-loop", size: S, state: todo}
  - {id: 2, kind: build, title: "the loop, its timer and its switch", size: S, state: todo}
---

# givvy-loop: a givvy again and again on a timer

## 1. Purpose

"schedule givvys (like on a loop if i have a cheap sticker givvy)". Runs the same givvy again every so often, until the seller stops it. Off until its warning is read (D5).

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

1. With the loop on, a givvy starts every N minutes, N being the seller's choice.
2. The loop waits for a running givvy or auction to end, and never starts one over another.
3. The strip shows that the loop is on, and when the next one starts.
4. "Stop everything", or its own switch, ends the loop at once.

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
