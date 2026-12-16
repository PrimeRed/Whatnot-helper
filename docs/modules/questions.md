---
module: questions
state: stub
kind: feature
phase: 2
order: 7
depends: [page-chat, screen, store]
files: [src/questions/**, e2e/questions/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/questions/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of questions", size: S, state: todo}
  - {id: 2, kind: build, title: "the list, the tick and the count", size: S, state: todo}
---

# questions: viewers' questions, to tick off

## 1. Purpose

Collects the chat lines that ask something into a list of their own, each ticked off when answered, so that a question is not lost in the chat. Telling a question is plain programmed logic, not AI (D4). It answers nothing itself.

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

1. A chat line that asks something appears in the list, with who asked.
2. A tick takes it off the open list, and a count shows how many are open.
3. The list is empty again at the next show, and no question is kept after it (D17).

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
