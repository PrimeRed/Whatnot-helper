---
module: page-health
state: stub
kind: page-reader
phase: 2
order: 2
depends: [types, lifecycle]
files: [src/page-health/**, e2e/page-health/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-health/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-health", size: S, state: todo}
  - {id: 2, kind: build, title: "the checks and their plain report", size: S, state: todo}
---

# page-health: whether Whatnot's page still has what the helper needs

## 1. Purpose

Checks, while the helper runs, that each thing the helper needs can still be found in Whatnot's page, and says which cannot (L1, L18). It mends nothing: when a part is missing the helper says so and steps aside (D10).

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

1. When Whatnot's page lacks something a page reader needs, the seller is told which part of the helper is off, in plain words.
2. A page reader that cannot find its place stops, and does not guess.
3. When the page is whole again, the part comes back without a reload.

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
