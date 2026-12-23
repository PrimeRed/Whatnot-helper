---
module: try-playback
state: stub
kind: walkthrough
phase: 8
order: 4
depends: [log-store, show-log, playback, show-search, playback-video]
files: [e2e/try-playback/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s e2e e2e/try-playback/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-playback", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-playback: the eighth phase, walked through

## 1. Purpose

One test that finds a sale in a past fake show and plays it, as a seller would.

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

1. It logs a fake show, searches an item's number, and plays the show from there with a made-up recording.
2. It deletes the show, and nothing of it is left.
3. By hand, the owner: a real show played with OBS's recording.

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
