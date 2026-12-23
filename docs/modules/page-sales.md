---
module: page-sales
state: stub
kind: page-reader
phase: 3
order: 4
depends: [types, lifecycle, page-health]
files: [src/page-sales/**, e2e/page-sales/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/page-sales/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-sales", size: S, state: todo}
  - {id: 2, kind: build, title: "each sale, once, with who and what", size: M, state: todo}
  - {id: 3, kind: build, title: "payments that fail, and givvies won", size: S, state: todo}
---

# page-sales: who bought what, from the page

## 1. Purpose

Reads from Whatnot's page each sale as it is made: the buyer, the item and its number, the price, and its kind, an auction won, a buy-now, an offer taken or a givvy. It also tells when Whatnot shows that a payment has not gone through. It reads only, and keeps nothing. `page-auction` tells what is on sale now; this tells what was sold.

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

1. Each sale of a fake show is given out once, with buyer, item, price and kind.
2. Each sale has a lasting identity, the same after a reload and in a second tab, by which another module knows it again. Two equal purchases stay two.
3. A payment that fails, and one that is put right, is told for the sale it belongs to.
4. What it cannot read of a sale it leaves out and says so: it never guesses a name (D16).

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
