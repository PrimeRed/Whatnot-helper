---
module: try-host
state: stub
kind: walkthrough
phase: 6
order: 9
depends: [risk-switches, schedules, approved-words, page-post, page-givvy, givvy-loop, polls, quiz]
files: [e2e/try-host/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-host/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-host", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-host: the sixth phase, walked through

## 1. Purpose

One test that runs the host on a fake show as a seller would.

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

1. A givvy loop cannot be turned on before its warning is agreed.
2. Turned on, it runs twice on the test's clock.
3. A poll is posted, and the fake viewers' votes are counted.
4. "Stop everything" ends the loop, and it stays ended after a reload.
5. By hand, the owner: the same on a real show, their own risk known (D5).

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
