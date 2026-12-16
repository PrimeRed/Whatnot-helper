---
module: page-chat
state: stub
kind: page-reader
phase: 2
order: 5
depends: [types, lifecycle, page-health]
files: [src/page-chat/**, e2e/page-chat/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-chat", size: S, state: todo}
  - {id: 2, kind: build, title: "reading the lines and telling their kinds", size: M, state: todo}
---

# page-chat: each chat line, as it arrives

## 1. Purpose

Reads Whatnot's live chat in the page and gives out each line as an event: who, what, and what kind it is, a message, a "joined" line or another notice. It reads only, saves nothing (D17), and treats every line as a stranger's text (D15).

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

1. Each line in Whatnot's chat is given out once, in order, with its kind.
2. A "joined" line is told from a message that only holds the word.
3. A burst of many lines at once loses none and does not slow the page.
4. When Whatnot's chat cannot be found, it says so through `page-health` and gives out nothing.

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
