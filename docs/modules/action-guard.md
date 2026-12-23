---
module: action-guard
state: stub
kind: library
phase: 3
order: 1
depends: [types]
files: [src/action-guard/**, e2e/action-guard/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/action-guard/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of action-guard", size: S, state: todo}
  - {id: 2, kind: build, title: "the guard: one at a time, confirmed, never retried", size: M, state: todo}
---

# action-guard: one action at a time, confirmed

## 1. Purpose

What every action on Whatnot's page passes through (D16, L3): one runs at a time, posts in a row of their own, it runs only on a real press of the seller's or a schedule the seller switched on, it waits to see that Whatnot did it, it is never retried on its own, and it keeps a least gap between posts. It adds no random delay, and does nothing to look human.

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

1. Of auctions and givvys one runs at a time, and of posts one, apart: a line waiting to be seen in the chat never holds up "Run next". A press that is refused says why, and every wait has an end.
2. An action whose result cannot be seen on the page ends as "not confirmed", and is not tried again on its own.
3. A made-up press, one that no person made, starts nothing.
4. Two posts are never closer than the least gap.
5. After "Stop everything", nothing starts by itself until the seller says so. The seller's own press always works. After a reload, until it is known whether a stop holds, only a real press starts anything.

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
