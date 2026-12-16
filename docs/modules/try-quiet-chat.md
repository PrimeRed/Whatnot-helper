---
module: try-quiet-chat
state: stub
kind: walkthrough
phase: 2
order: 8
depends: [fake-from-capture, page-health, page-video, screen, page-chat, quiet-chat, questions]
files: [e2e/try-quiet-chat/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-quiet-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-quiet-chat", size: S, state: todo}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-quiet-chat: the second phase, walked through

## 1. Purpose

One test that does what a seller does with the new screen and the quiet chat on a fake show, start to end.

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

1. The helper's screen opens on the fake show, with the video in the centre.
2. The chat shows no "joined" line while the fake show posts many.
3. A question from the fake chat is ticked off.
4. One press goes back to Whatnot's own screen.
5. By hand, the owner: the same on a real show.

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
