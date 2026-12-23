---
module: buyers
state: stub
kind: background
phase: 4
order: 1
depends: [types, log-store, router]
files: [src/buyers/**, e2e/buyers/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit src/buyers/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of buyers", size: S, state: todo}
  - {id: 2, kind: build, title: "the show's buyers: number and count", size: S, state: todo}
  - {id: 3, kind: build, title: "who has not bought before", size: S, state: todo}
---

# buyers: this show's buyers, and who is new

## 1. Purpose

Gives each buyer of a show their box number, in the order they first buy, and counts what they have won. It also tells who has not bought before, by looking through the shows that `log-store` still keeps. It is handed each sale by message, and keeps no list of its own: names are in `log-store` alone (D3, D22).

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

1. A buyer has the same number all show long, after a reload and a restart too.
2. A new show begins at number 1.
3. Whether a givvy gives a number is the seller's choice.
4. A buyer who is in no kept show is told as new. It knows only the sales the helper has seen, and a deleted show is forgotten.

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
