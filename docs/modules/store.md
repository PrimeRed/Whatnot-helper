---
module: store
state: stub
kind: background
phase: 1
order: 4
depends: [types, router]
files: [src/store/**, e2e/store/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/store/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of store", size: S, state: todo}
  - {id: 2, kind: build, title: "saving and reading, closed to the page's script", size: M, state: todo}
---

# store: settings and state, behind the background part

## 1. Purpose

Keeps what must outlive a reload, such as settings and the last-used auction settings, in the seller's own browser and nowhere else (D3). The page's script reaches it only by message. It keeps no secret, which is `secrets`' job, and never saves chat (D17).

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

1. What is saved is there after the browser restarts.
2. The script in Whatnot's page cannot read the browser's storage itself (D13).
3. Nothing is synced to a Google account (D17).
4. A value saved by an older version is still read, or is put right, after an update.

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
