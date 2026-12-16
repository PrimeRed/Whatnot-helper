---
module: quiz
state: stub
kind: feature
phase: 5
order: 8
depends: [page-post, page-chat, approved-words, risk-switches, screen]
files: [src/quiz/**, e2e/quiz/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/quiz/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of quiz", size: S, state: todo}
  - {id: 2, kind: build, title: "a round: the question, the first right answer, the score", size: M, state: todo}
  - {id: 3, kind: build, title: "the seller's own questions, and drafts to approve", size: S, state: todo}
---

# quiz: a quiz game in chat

## 1. Purpose

"an AI chatbot able to run things like quizzes, maybe other games". Runs a quiz round in chat: it posts a question, finds the first right answer among the viewers', and keeps the score. Running a round is plain programmed logic; AI may only draft questions, which the seller approves beforehand (D4, D15). It gives no prize itself.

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

1. A round posts an approved question, and names the first viewer who answers right.
2. The score of the show is kept, and shown to the seller.
3. A right answer is found whatever its capitals or spaces.
4. The seller ends a round in one press.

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
