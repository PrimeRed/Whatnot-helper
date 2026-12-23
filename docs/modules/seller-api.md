---
module: seller-api
state: stub
kind: link
phase: 5
order: 3
depends: [secrets, router, types]
files: [src/seller-api/**, e2e/seller-api/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/seller-api/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of seller-api", size: S, state: todo}
  - {id: 2, kind: build, title: "the client, its pace and its errors", size: M, state: todo}
  - {id: 3, kind: build, title: "products and their weight", size: S, state: todo}
---

# seller-api: the link to Whatnot's official Seller API

## 1. Purpose

Talks to Whatnot's official Seller API with the seller's own token, for what that covers (D5): products and their shipping weight to begin with. It keeps to the API's pace, and says plainly when the API refuses or has changed (L6). It stores no address and no email of a buyer (L7).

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

1. With a good token, it reads the seller's products.
2. With a bad or missing token, it says so, and how to put it right.
3. It stays under the API's limit of calls, however fast it is asked.
4. An answer in a shape it does not know is a reason, not a crash.
5. No test calls the real API (L6).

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
