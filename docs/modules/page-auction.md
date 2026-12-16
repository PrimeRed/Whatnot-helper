---
module: page-auction
state: stub
kind: page-reader
phase: 3
order: 3
depends: [types, lifecycle, page-health]
files: [src/page-auction/**, e2e/page-auction/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-auction/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-auction", size: S, state: todo}
  - {id: 2, kind: build, title: "reading the running auction", size: S, state: todo}
---

# page-auction: the auction that is running

## 1. Purpose

Reads from Whatnot's page what is on sale now: the item, the time left, the top bid, how many are watching, and when it sells. It reads only.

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

1. While an auction runs, the item, the time left and the top bid are given out as they change.
2. When it ends, it says whether it sold, and for how much.
3. When nothing is on sale, it says so.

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
