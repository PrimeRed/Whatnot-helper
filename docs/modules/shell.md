---
module: shell
state: stub
kind: extension
phase: 1
order: 6
depends: [types, lifecycle, router, fake-whatnot]
files: [src/shell/**, e2e/shell/**, src/entrypoints/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/shell/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of shell", size: S, state: todo}
  - {id: 2, kind: build, title: "the extension loads on the seller page and nowhere else", size: M, state: todo}
---

# shell: the extension itself, on Whatnot's seller page

## 1. Purpose

The extension as Chrome loads it: its manifest, its script in Whatnot's seller live page, its background part. It starts the other parts and does nothing else. It asks for whatnot.com alone (D14) and runs nothing in Whatnot's own world.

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

1. Loaded in Chrome, it starts on Whatnot's seller live page and on no other page.
2. Its built manifest asks for whatnot.com alone (D14).
3. After the background part has slept and woken, the page's script still gets its answers (L2).
4. When Whatnot's page moves between its own screens without a reload, the extension starts and stops with the seller live page.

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
