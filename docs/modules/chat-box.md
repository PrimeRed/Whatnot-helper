---
module: chat-box
state: stub
kind: feature
phase: 3
order: 10
depends: [page-post, screen]
files: [src/chat-box/**, e2e/chat-box/**]
sources: [docs/sources/chat-box-note.md]
connectors: []
done_check: "pnpm -s unit src/chat-box/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of chat-box", size: S, state: todo}
  - {id: 2, kind: build, title: "the box, sending, and what it says when a line did not go", size: S, state: todo}
---

# chat-box: the seller's own words into the chat

## 1. Purpose

"are you saying I can't put messages in from this interface? I would like to". A box by the quiet chat where the seller types a line and sends it to Whatnot's chat with Enter, through `page-post`. Each line is the seller's own, sent by their own press, so it needs no warning switch (D21). It writes nothing by itself.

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

1. A line typed and sent with Enter shows in Whatnot's chat, once.
2. The words stay in the box until the line is seen in the chat. When it could not be sent, the box says so and keeps them.
3. Nothing is sent without a press, and nothing is sent twice.
4. The helper's keys do nothing while the seller types.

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
