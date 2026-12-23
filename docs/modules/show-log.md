---
module: show-log
state: stub
kind: feature
phase: 3
order: 12
depends: [log-store, page-chat, page-lineup, page-auction, page-sales, store, screen]
files: [src/show-log/**, e2e/show-log/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/show-log/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of show-log", size: S, state: todo}
  - {id: 2, kind: build, title: "the switch with its plain line, and writing a show down", size: M, state: todo}
  - {id: 3, kind: build, title: "the list of shows: save as a file, delete", size: S, state: todo}
---

# show-log: writes each show down as it happens

## 1. Purpose

"save out the entire chat for each unique show", "we should plan logging everything now". While its switch is on, writes down each show from start to end, each line with its time: every message, join and notice in the chat, what was on sale with its name and number, and who won it and for how much. Off until the seller turns it on after a plain line that says what is kept, where, and until when (D20). It lists the shows kept, saves one as a file, and deletes one. It is what `playback` will play, so what it writes is enough to play a show in real time and to find an item or a viewer in it. No AI (D4).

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

1. Off when the helper is first installed. Turning it on shows the plain line first, which also says that removing the helper from Chrome deletes the logs.
2. With it on, every message, join, item and sale of a fake show is in the log, in order, each with its time of day.
3. The seller can see at a glance that it is on.
4. The list names each show by its date and title. One press saves a show as a file, and deleting one asks once.
5. When something could not be written down, the screen says so, and the log shows where the gap is.
6. Nothing of a log leaves the computer (D17).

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
