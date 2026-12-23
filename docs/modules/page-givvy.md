---
module: page-givvy
state: stub
kind: page-actor
phase: 6
order: 5
depends: [action-guard, page-health]
files: [src/page-givvy/**, e2e/page-givvy/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-givvy/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-givvy", size: S, state: todo}
  - {id: 2, kind: build, title: "starting a givvy and seeing it begin", size: M, state: todo}
---

# page-givvy: a givvy started through Whatnot's own givvy feature

## 1. Purpose

Starts a givvy in Whatnot's page with the seller's settings, using Whatnot's own givvy feature, which draws the winner (D5). It draws no winner itself, and ties no prize to a purchase.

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

1. Asked to, it starts a givvy with the seller's last givvy settings.
2. It answers "started" only once the running givvy can be seen.
3. It never starts one while another runs.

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
