---
module: shortcuts
state: stub
kind: feature
phase: 4
order: 5
depends: [shell, screen, run-sheet, stop-all, settings]
files: [src/shortcuts/**, e2e/shortcuts/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/shortcuts/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of shortcuts", size: S, state: todo}
  - {id: 2, kind: build, title: "the keys and changing them", size: S, state: todo}
---

# shortcuts: a key for every action

## 1. Purpose

Gives every action of the helper a key, so that a seller with a watch in one hand, or a button pad such as a Stream Deck, can press it (D1). The seller can change the keys. It adds no action of its own.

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

1. Each action on the screen shows its key.
2. A key does what its button does, through the same guard.
3. A key does nothing while the seller is typing in a box.
4. The seller can change a key, and two actions cannot share one.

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
