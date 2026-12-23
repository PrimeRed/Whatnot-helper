---
module: privacy-notice
state: stub
kind: page
phase: 8
order: 3
depends: [settings]
files: [src/privacy-notice/**, e2e/privacy-notice/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/privacy-notice/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of privacy-notice", size: S, state: todo}
  - {id: 2, kind: build, title: "the notice and its place", size: S, state: todo}
---

# privacy-notice: what data goes where, told plainly

## 1. Purpose

Tells the seller, in the product, what the helper reads, what it keeps and what leaves their computer, and to whom (D3, L17). It is the truth of what the code does, and changes when that does.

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

1. It lists each thing that leaves the computer, and where it goes: Whatnot, the seller's OBS, the AI provider.
2. It says what is kept, where, and how to delete it, the show log and the viewers' names in it among it (D20), and each show's buyers where labels are on (D22).
3. It is reached from the settings page and from first run.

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
