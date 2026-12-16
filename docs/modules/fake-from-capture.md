---
module: fake-from-capture
state: stub
kind: library
phase: 2
order: 1
depends: [fake-whatnot, page-capture]
files: [src/fake-from-capture/**, e2e/fake-from-capture/**, fakes/captured/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/fake-from-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of fake-from-capture", size: S, state: todo}
  - {id: 2, kind: build, title: "the fake's pages made from the saved copies", size: M, state: todo}
---

# fake-from-capture: the fake page built from the owner's saved copies

## 1. Purpose

Turns the copies in `captures/` that the owner saved on a show into the pages the fake Whatnot serves, so that tests run against Whatnot's real structure (L5, D12). It changes nothing in `captures/`, which is the owner's.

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

1. The fake Whatnot serves a page with the structure of the owner's latest saved copy.
2. A new saved copy is taken up by one command, with no hand work.
3. It says plainly what changed in structure between two saved copies, so that a break is seen before sellers see it (L1).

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
