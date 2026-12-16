---
module: weight
state: stub
kind: feature
phase: 4
order: 4
depends: [seller-api, page-lineup, run-sheet, screen]
files: [src/weight/**, e2e/weight/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/weight/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of weight", size: S, state: todo}
  - {id: 2, kind: build, title: "the weight shown and changed", size: S, state: todo}
---

# weight: the next item's weight, changed on its own

## 1. Purpose

"to be able to change weight independently, if possible". Changes the shipping weight of the next item without opening its listing, through the official Seller API. It changes the weight and nothing else of the product.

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

1. The next item's weight is shown, and is changed in two presses.
2. The change is confirmed from Whatnot's answer, or the seller is told it did not take.
3. Nothing else of the product changes.
4. Without a token, it says what to set up, and the rest of the helper works.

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
