---
module: quiet-chat
state: stub
kind: feature
phase: 2
order: 6
depends: [page-chat, screen]
files: [src/quiet-chat/**, e2e/quiet-chat/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/quiet-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of quiet-chat", size: S, state: todo}
  - {id: 2, kind: build, title: "the chat, the joins left out, the switch", size: M, state: todo}
---

# quiet-chat: the chat without the joins

## 1. Purpose

"the chat has constant "join" messages cluttering the chat feed so i keep having to scroll back to find stuff". Shows the chat with the "joined" lines left out, so that real messages stay on screen. A switch shows the joins again. It only changes what the seller sees: nothing is posted, and Whatnot's own chat is untouched.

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

1. With joins hidden, no "joined" line is shown, and a count says how many were left out.
2. The "Show joins" switch shows them again, and is remembered.
3. A new message does not move the chat while the seller has scrolled back to read.
4. A message is shown as plain text, whatever it holds (D15).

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
