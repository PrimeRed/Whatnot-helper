---
module: print-link
state: stub
kind: link
phase: 4
order: 4
depends: [types, router, print-helper]
files: [src/print-link/**, e2e/print-link/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/print-link/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of print-link", size: S, state: todo}
  - {id: 2, kind: build, title: "reaching the program, and its answers", size: M, state: todo}
---

# print-link: the background part's line to the print helper

## 1. Purpose

Talks to `print-helper` from the background part, for the parts that print. It hands over a picture and a printer's name, and gives back what came of it. It is the only part that names the program. Chrome's leave to talk to it is asked for when the seller turns labels on, and not before (D14, D22).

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

1. Against a stand-in for the program, a picture handed over is answered sent, failed or unclear, with the reason.
2. Without the program it says that it is not installed. It asks the program's version first: one too old is named, with what to do, and the version before the newest still works.
3. It asks Chrome's leave before it waits for anything else, since Chrome refuses one asked long after the press.
4. It holds after the background part has slept (L2).
5. A picture is never handed over a second time on its own after an unclear answer (L3).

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
