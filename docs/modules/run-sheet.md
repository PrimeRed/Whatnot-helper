---
module: run-sheet
state: stub
kind: feature
phase: 3
order: 6
depends: [page-run, page-lineup, page-auction, store, screen]
files: [src/run-sheet/**, e2e/run-sheet/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/run-sheet/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of run-sheet", size: S, state: todo}
  - {id: 2, kind: build, title: "the sheet, and Run next with the last settings", size: M, state: todo}
  - {id: 3, kind: build, title: "Run next 3, and stopping after this one", size: S, state: todo}
---

# run-sheet: what is next, and one tap to run it

## 1. Purpose

"I would like one-click runs for multiple projducts with my last settings". Shows what is next with the last-used settings in one line, a big "Run next", and "Run next 3" to run several in a row. It remembers the settings last used. It does not edit a listing.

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

1. "Run next" starts the top product with the last-used settings, in one press.
2. While one runs, the button cannot start another.
3. "Run next 3" runs three, one after the other, and "Stop after this one" ends the row.
4. Changed settings are the last-used ones from then on, and after a restart.
5. A row that is not confirmed stops, and says which product it stopped at.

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
