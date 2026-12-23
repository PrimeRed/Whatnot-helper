---
module: log-store
state: stub
kind: background
phase: 3
order: 11
depends: [types, router]
files: [src/log-store/**, e2e/log-store/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/log-store/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of log-store", size: S, state: todo}
  - {id: 2, kind: build, title: "keeping a show, line by line, and giving it back", size: M, state: todo}
  - {id: 3, kind: build, title: "deleting a show, and a full disk", size: S, state: todo}
---

# log-store: what holds viewers' names, kept on the seller's computer

## 1. Purpose

Keeps the log of each show: its lines, each with its time, in the seller's own browser and nowhere else (D3, D20). It keeps a show until the seller deletes it, and loses nothing when Chrome puts the background part to sleep mid-show (L2). Where labels are on it also keeps each show's sales and buyers, and what became of each label (D22). Viewers' names are kept here and nowhere else: `store` holds small settings and never what a stranger wrote.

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

1. What was kept is there after the browser restarts, and after the background part has slept mid-show.
2. A sale handed over twice, by a reload, a second tab or two modules, is kept once.
3. Each show is a log of its own, and a show left and opened again goes on in the same log.
4. Deleting a show removes every line of it.
5. When there is no more room it says so, and loses nothing kept before.
6. The script of Whatnot's page cannot read a log (D13): the store is opened by the background part alone, never by the page's script, whose storage is Whatnot's own.
7. A show of 20,000 lines is kept without slowing the screen.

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
