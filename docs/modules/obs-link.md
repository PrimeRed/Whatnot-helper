---
module: obs-link
state: stub
kind: link
phase: 6
order: 1
depends: [secrets, router, settings, types]
files: [src/obs-link/**, e2e/obs-link/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/obs-link/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of obs-link", size: S, state: todo}
  - {id: 2, kind: build, title: "the connection, its sign-in and its errors", size: M, state: todo}
  - {id: 3, kind: build, title: "a picture of a source", size: S, state: todo}
---

# obs-link: the link to OBS on the same computer

## 1. Purpose

Talks to OBS on the seller's own computer through OBS's built-in link, from the background part (L15), for the parts that need OBS: a picture of the camera, the OBS panel's buttons, the cards on the video. Access to OBS is asked for when the seller switches it on (D14). It reaches no other computer.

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

1. With OBS open and the password set, it connects, and says so.
2. With OBS closed or the password wrong, it says which, and how to put it right.
3. It gives a picture of a named source, at a size fit for the AI call.
4. It asks for its access only when the seller turns it on.
5. No test needs a real OBS.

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
