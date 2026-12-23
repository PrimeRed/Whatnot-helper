---
module: risk-switches
state: stub
kind: feature
phase: 6
order: 1
depends: [store, settings, screen]
files: [src/risk-switches/**, e2e/risk-switches/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/risk-switches/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of risk-switches", size: S, state: todo}
  - {id: 2, kind: build, title: "the switches and their warnings", size: S, state: todo}
---

# risk-switches: each self-acting part off until its warning is read

## 1. Purpose

Keeps each part that acts on its own, the host's posts, givvy loops and timed polls, switched off until the seller turns it on after a plain warning that Whatnot's rules may not allow it (D5). It decides nothing for the seller, and hides nothing from Whatnot.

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

1. Each such part is off when the helper is first installed.
2. Turning one on shows its warning first, in plain words, and needs a clear yes.
3. A part that is off cannot be started by a key, a schedule or a message.
4. The seller can see at a glance which are on, and turn each off in one press.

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
