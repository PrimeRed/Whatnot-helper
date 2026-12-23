---
module: store-listing
state: stub
kind: package
phase: 8
order: 4
depends: [shell, privacy-notice, print-helper]
files: [src/store-listing/**, e2e/store-listing/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/store-listing/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of store-listing", size: S, state: todo}
  - {id: 2, kind: build, title: "the package, the listing and the policies", size: M, state: todo}
---

# store-listing: the Chrome Web Store listing and its package

## 1. Purpose

What the Chrome Web Store needs to offer the helper to other sellers (L17): the package, the listing's words and pictures, the single purpose, the privacy policy and the limited-use statement. It publishes nothing: the owner sends it in.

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

1. One command makes the package the store takes.
2. The package holds no code fetched from elsewhere and nothing hidden.
3. The listing says in one sentence what the helper is for, and names each access it asks for and why.
4. It says where the print program is downloaded, and how a seller can tell that it is the real one.
5. By hand, the owner: the package sent in from their own store account.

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
