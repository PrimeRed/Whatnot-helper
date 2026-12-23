---
module: first-run
state: stub
kind: page
phase: 8
order: 1
depends: [settings, shell, screen]
files: [src/first-run/**, e2e/first-run/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/first-run/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of first-run", size: S, state: todo}
  - {id: 2, kind: build, title: "the first-run steps", size: M, state: todo}
---

# first-run: a new seller walked through setting up

## 1. Purpose

What a seller who has just installed the helper sees first: what it does, what it needs, and each step of setting up, in plain words, with nothing required but Whatnot's seller page open. It sets up nothing the seller did not ask for.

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

1. After install, the seller reaches a working screen on their next show without reading anything else.
2. Each part that needs a key or OBS says so, and can be left for later.
3. It says once, plainly, that part of the helper is a grey area in Whatnot's rules (D5).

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
