---
module: playback
state: stub
kind: page
phase: 8
order: 1
depends: [log-store, show-log, shell]
files: [src/playback/**, e2e/playback/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/playback/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of playback", size: S, state: todo}
  - {id: 2, kind: build, title: "a show played in real time", size: M, state: todo}
  - {id: 3, kind: build, title: "pause, jump and speed", size: S, state: todo}
---

# playback: a past show, played again

## 1. Purpose

"it would be real cool if I could play it back in real time". A page of the helper's own that plays a logged show as it happened: the chat, the items and the sales, at the pace they came (D20). It only reads the log. No AI (D4).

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

1. A chosen show plays from its start, each line at the time it came.
2. The seller can pause, jump to any time and play faster.
3. A gap in the log is shown as one.
4. What strangers wrote is shown as plain text (D15).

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
