---
module: try-capture
state: stub
kind: walkthrough
phase: 1
order: 8
depends: [types, lifecycle, router, store, fake-whatnot, shell, page-capture]
files: [e2e/try-capture/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-capture", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-capture: the first phase, walked through

## 1. Purpose

One test that does what the owner will do first: load the extension on the fake seller page, press Capture, and check that the saved copy holds nothing real. The owner's own try is both of these, private first: "I try it on a private show first to see it's safe, then capture again during a real show with chat and an auction running."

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

1. The extension loads on the fake seller page.
2. Pressing Capture saves a file.
3. No name and no message of the fake show is in the file.
4. By hand, the owner: a capture on a private show, checked clean, then one on a real show with chat and an auction running, both added to `captures/`.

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
