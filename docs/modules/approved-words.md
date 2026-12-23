---
module: approved-words
state: stub
kind: feature
phase: 6
order: 3
depends: [store, settings, page-post]
files: [src/approved-words/**, e2e/approved-words/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/approved-words/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of approved-words", size: S, state: todo}
  - {id: 2, kind: build, title: "the lines, and approving them", size: S, state: todo}
---

# approved-words: the words the seller approved for the host

## 1. Purpose

Keeps the lines the host may post, each written or approved by the seller beforehand (D15, L22). The host posts nothing that is not here: it gives an approved line in the form that `page-post` takes. Where AI drafts a line, such as a quiz question, it is a draft until the seller approves it (D4).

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

1. The seller writes, changes and deletes the host's lines.
2. A line drafted by AI is marked as a draft, and cannot be posted until approved.
3. A line shows, before it is approved, exactly as it will be posted.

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
