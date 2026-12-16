---
module: router
state: stub
kind: background
phase: 1
order: 3
depends: [types]
files: [src/router/**, e2e/router/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/router/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of router", size: S, state: todo}
  - {id: 2, kind: build, title: "checking the sender and the shape, and handing on", size: S, state: todo}
---

# router: the door of the background part

## 1. Purpose

Every message to the background part comes through it. It checks who sent the message and what it holds, hands it to the part it is for, and refuses the rest (L23). It does nothing with a message itself.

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

1. A message from anywhere but the extension's own script on Whatnot's seller page, or its own pages, is refused.
2. A message that is not one of the closed list in `types` is refused, with a reason.
3. No message can make the background part fetch an address that the message names.
4. It listens to nothing from other extensions or from web pages.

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
