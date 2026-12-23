---
module: try-run-next
state: stub
kind: walkthrough
phase: 3
order: 13
depends: [action-guard, page-lineup, page-auction, page-sales, page-run, run-sheet, status-block, stop-all, page-post, chat-box, log-store, show-log]
files: [e2e/try-run-next/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-run-next/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-run-next", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-run-next: the third phase, walked through

## 1. Purpose

One test that runs products on a fake show as a seller would.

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

1. "Run next" starts the top product with the last-used settings, in one press.
2. A second press while it runs does nothing.
3. The status block shows it, and the next product moves up when it sells.
4. "Run next 3" is stopped by "Stop everything".
5. A line typed in the helper's chat box shows in Whatnot's chat.
6. With the show log on, the chat, the item and the sale are in it afterwards.
7. By hand, the owner: the same on a real show.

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
