---
module: print-helper-mac
state: stub
kind: program
phase: 8
order: 2
depends: [print-helper]
files: [native/print-helper-mac/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit native/print-helper-mac/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of print-helper-mac", size: S, state: todo}
  - {id: 2, kind: build, title: "the program on a Mac", size: M, state: todo}
---

# print-helper-mac: the print helper on a Mac

## 1. Purpose

The same small program for sellers on a Mac, the owner's own computer being on Windows. It meets the same acceptance as `print-helper`, and gives `print-link` the same answers.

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

1. All that `print-helper` does on Windows it does on a Mac.
2. `print-link` needs no change for it.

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
