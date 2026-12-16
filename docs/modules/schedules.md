---
module: schedules
state: stub
kind: background
phase: 5
order: 2
depends: [store, router, types]
files: [src/schedules/**, e2e/schedules/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/schedules/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of schedules", size: S, state: todo}
  - {id: 2, kind: build, title: "the jobs, the alarms and what was missed", size: M, state: todo}
---

# schedules: timed jobs that outlive the background part's sleep

## 1. Purpose

Keeps each timed job firing at its time, though the background part sleeps in between (L2, L14): a job is kept as its next time to fire, an alarm wakes the background part, and the page is told to act. What was missed while the page was closed is not made up for in a burst. It decides nothing about what a job does.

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

1. A job set for every N minutes fires every N minutes while the show's page is open, though the background part slept in between.
2. After the page was closed and opened again, a missed job fires once at most.
3. "Stop everything" clears every job.
4. No job fires closer to another than the least gap of `action-guard`.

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
