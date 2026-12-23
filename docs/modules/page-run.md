---
module: page-run
state: stub
kind: page-actor
phase: 3
order: 5
depends: [action-guard, page-health, page-lineup, page-auction]
files: [src/page-run/**, e2e/page-run/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/page-run/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-run", size: S, state: todo}
  - {id: 2, kind: build, title: "starting an auction with given settings", size: M, state: todo}
  - {id: 3, kind: build, title: "seeing that Whatnot did it", size: S, state: todo}
---

# page-run: an auction started for the seller

## 1. Purpose

"multiple clicks need to be performed for basic actions". Starts one product's auction in Whatnot's page with given settings, as the seller's own clicks would, and sees that it began. It starts only what it is asked to, through `action-guard`, and never ends a show.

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

1. Asked to run a product with settings, the auction begins in Whatnot's page with those settings.
2. It answers "started" only once the running auction can be seen.
3. When Whatnot's controls are not where they should be, it does nothing and says so.
4. It never starts a second auction while one runs (L3).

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
