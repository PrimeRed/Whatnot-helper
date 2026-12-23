---
module: label-setup
state: stub
kind: feature
phase: 4
order: 5
depends: [label-maker, print-link, store, screen]
files: [src/label-setup/**, e2e/label-setup/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/label-setup/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of label-setup", size: S, state: todo}
  - {id: 2, kind: build, title: "the choices with a preview", size: M, state: todo}
  - {id: 3, kind: build, title: "the printer, the size, and a test label", size: S, state: todo}
---

# label-setup: what goes on a label, and when

## 1. Purpose

"Can this be selectable in the helper?". Where the seller sets their labels up: the printer, the label's size, when one prints (every sale, each new customer of the show, or both), and a switch for each thing on it: the winner's name, the item, the buyer's box number and count, the price, the item number, the time, the payment and givvy marks, the first-time mark. A preview beside the switches shows the label as it will print.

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

1. Each switch changes the preview at once, and the next label.
2. A test label prints in one press.
3. The choices hold after a restart.
4. It begins with the winner's name and the item on, for every sale, on a 1 by 2 label. Labels are off when the helper is first installed. Turning them on says first that each show's buyers and sales are kept on this computer until the seller deletes them, and deleting a show is one press away (D22).
5. It works by keyboard alone (D18).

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
