---
module: stop-all
state: stub
kind: feature
phase: 3
order: 7
depends: [action-guard, store, screen]
files: [src/stop-all/**, e2e/stop-all/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/stop-all/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of stop-all", size: S, state: todo}
  - {id: 2, kind: build, title: "the button, and the stop that holds", size: S, state: todo}
---

# stop-all: the Stop everything button

## 1. Purpose

One always-visible button that stops everything the helper is doing or would do on its own: a row of runs, and later every loop and timed job (D16). It holds after a reload, until the seller starts things again. It does not end the show or the auction that is running.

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

1. One press stops every row and every timed job, at once.
2. After a reload, and after the browser restarts, everything is still stopped.
3. It is on screen at all times, and has a key.
4. It says what it stopped.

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
