---
module: print-helper
state: stub
kind: program
phase: 4
order: 3
depends: [types]
files: [native/print-helper/**]
sources: [docs/sources/labels-note.md]
connectors: []
done_check: "pnpm -s unit native/print-helper/"
review: true
slices:
  - {id: 1, kind: design, title: "the design of print-helper", size: S, state: todo}
  - {id: 2, kind: build, title: "the program: its printers, and printing one picture", size: M, state: todo}
  - {id: 3, kind: build, title: "installing and removing it on Windows", size: M, state: todo}
---

# print-helper: the small program that prints

## 1. Purpose

A small program that the seller installs once beside the extension, since Chrome cannot print without its print window (D22). Chrome starts it and talks to it. It names the printers that Windows knows, and prints a picture on the one it is told. It does nothing else: it opens no address, listens on no port, and keeps nothing.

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

1. It names the printers that the computer knows, a USB label printer among them.
2. It prints one picture at its true size on the named printer, with no window.
3. It says when a printer is missing, off or out of labels, as far as Windows tells.
4. Only this helper's extension can start it.
5. It installs and is removed without administrator rights.
6. By hand, the owner: a label on their own printer.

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
