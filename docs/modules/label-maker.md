---
module: label-maker
state: stub
kind: library
phase: 4
order: 2
depends: [types]
files: [src/label-maker/**, e2e/label-maker/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/label-maker/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of label-maker", size: S, state: todo}
  - {id: 2, kind: build, title: "a label drawn from a sale and the choices", size: M, state: todo}
---

# label-maker: one label, drawn as a picture

## 1. Purpose

Draws a label from a sale and the seller's choices, at the size and sharpness of the seller's labels, 1 by 2 inches to begin with. It draws a picture and not a printer's own commands, so that any printer can print it and a viewer's name can only ever be text (D15). No AI (D4).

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

1. Each choice switched on shows on the label, and none that is off.
2. A long name or item is made smaller, then cut with a mark, and never runs off the label.
3. The box number can be read from arm's length.
4. A name with emoji or letters of any language is drawn, or shown by a plain mark.
5. The same sale and choices give the same picture.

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
