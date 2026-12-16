---
module: settings
state: stub
kind: page
phase: 4
order: 2
depends: [secrets, store, shell]
files: [src/settings/**, e2e/settings/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/settings/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of settings", size: S, state: todo}
  - {id: 2, kind: build, title: "the page and its form", size: M, state: todo}
  - {id: 3, kind: build, title: "the secrets typed in and checked", size: S, state: todo}
---

# settings: the extension's own settings page

## 1. Purpose

The helper's own page, apart from Whatnot's, where a seller sets it up: the token and the keys, which side the actions sit on, and what each part may do. Secrets are typed here and nowhere else (D13).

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

1. The seller opens it from the helper's screen and from Chrome's own menu.
2. A secret typed in is shown as dots, and is never shown again in full.
3. Each setting takes effect without a reload of Whatnot's page.
4. It works by keyboard alone (D18).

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
