---
module: types
state: stub
kind: library
phase: 1
order: 1
depends: []
files: [src/types/**, e2e/types/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/types/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of types", size: S, state: todo}
  - {id: 2, kind: build, title: "the result, the messages and the events", size: S, state: todo}
---

# types: the shared types every part speaks in

## 1. Purpose

The words the parts use with each other: a result that is either the answer or a reason, the messages between the page's script and the background part, and the events a page reader gives out. It holds no behaviour of its own and reads nothing.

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

1. A result is either an answer or a reason, and code that ignores the reason does not pass the type check.
2. Every message between the page's script and the background part is one of a closed list, and a `switch` that misses one does not pass the type check.
3. A message has no place for a secret (D13).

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
