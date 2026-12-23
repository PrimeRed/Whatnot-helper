---
module: polls
state: stub
kind: feature
phase: 5
order: 7
depends: [page-post, page-chat, approved-words, schedules, risk-switches, screen]
files: [src/polls/**, e2e/polls/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/polls/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of polls", size: S, state: todo}
  - {id: 2, kind: build, title: "a poll posted and its votes counted", size: M, state: todo}
  - {id: 3, kind: build, title: "a poll on a timer", size: S, state: todo}
---

# polls: a poll counted from chat

## 1. Purpose

"perform scheduled polls, (like music selection for the stream)". Whatnot has no polls of its own (L10), so a poll is an approved line posted in chat, and the votes are counted from what viewers answer. Counting is plain programmed logic (D4). A timed poll is off until its warning is read (D5).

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

1. A poll posts its question and its choices, and counts each viewer's vote once.
2. The seller sees the count as it grows, and the winner at the end.
3. A poll can be set to run at a time, or every N minutes.
4. A vote is counted from plain text only, whatever else the message holds (D15).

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
