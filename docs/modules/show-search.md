---
module: show-search
state: stub
kind: feature
phase: 8
order: 2
depends: [log-store, playback]
files: [src/show-search/**, e2e/show-search/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/show-search/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of show-search", size: S, state: todo}
  - {id: 2, kind: build, title: "finding a word, and jumping to it", size: S, state: todo}
---

# show-search: finds an item, a number or a viewer in past shows

## 1. Purpose

"a search function for keywords like the item name or number or username or whatever". Finds words in one show or in all of them: in messages, viewers' names, item names and numbers. A press on a find opens `playback` at that moment.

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

1. A search for an item's name, its number, or a viewer's name finds each place it stands, whatever its capitals.
2. It searches one show, or all.
3. A press on a find plays the show from just before it.
4. It answers within a second on a hundred shows.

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
