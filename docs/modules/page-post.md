---
module: page-post
state: stub
kind: page-actor
phase: 3
order: 8
depends: [action-guard, page-health]
files: [src/page-post/**, e2e/page-post/**]
sources: [docs/sources/chat-box-note.md]
connectors: []
done_check: "pnpm -s unit src/page-post/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-post", size: S, state: todo}
  - {id: 2, kind: build, title: "posting a line and seeing it land", size: M, state: todo}
---

# page-post: one line, posted in Whatnot's chat

## 1. Purpose

Posts one line in Whatnot's chat as the seller, through `action-guard`. It posts only a line that the seller typed or confirmed just now, or, from phase 5, one they approved beforehand (D15, D21). It cannot tell a line's origin from its words, so its face takes each kind as a type of its own: `chat-box` makes the first, `approved-words` will make the second.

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

1. A line that the seller sent appears in Whatnot's chat, once.
2. A line that the seller neither sent, confirmed nor approved cannot be handed to it.
3. It answers "posted" only once the line can be seen in the chat.
4. When it cannot tell whether a line went, it says so and does not try again (L3).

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
