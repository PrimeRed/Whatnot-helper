---
module: live-labels
state: stub
kind: feature
phase: 4
order: 6
depends: [page-sales, buyers, log-store, label-maker, label-setup, print-link, screen]
files: [src/live-labels/**, e2e/live-labels/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/live-labels/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of live-labels", size: S, state: todo}
  - {id: 2, kind: build, title: "a label for each sale, once and in order", size: M, state: todo}
  - {id: 3, kind: build, title: "printing again, and what did not print", size: S, state: todo}
---

# live-labels: a label for each sale, as it happens

## 1. Purpose

"The receipts should print live during the show." On each sale it prints the labels that the seller has chosen, by itself and in order. It shows the last ones with a button to print one again, and says when one did not print, so that no sale goes without its label unseen.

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

1. On a fake show each sale prints its label once, within three seconds.
2. Set to each new customer, a buyer's second win prints none.
3. A reload in mid-show, or a second tab, prints nothing twice, and misses no sale that Whatnot's page still shows: the background part marks a label as handed over before it is sent.
4. With the printer off, the labels wait and the screen says so. They print, in order, when the seller says go on.
5. One press prints any label of the show again.
6. One switch stops the labels, and the show goes on. "Stop everything" leaves them printing (D22).
7. A label whose answer was unclear is shown as such, for the seller to look and print again.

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
