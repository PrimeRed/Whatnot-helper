---
module: page-capture
state: stub
kind: page-reader
phase: 1
order: 7
depends: [types, lifecycle, shell]
files: [src/page-capture/**, e2e/page-capture/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-capture", size: S, state: todo}
  - {id: 2, kind: build, title: "the scrubber: structure kept, every text replaced", size: M, state: todo}
  - {id: 3, kind: build, title: "the capture button and the saved file", size: S, state: todo}
---

# page-capture: a copy of Whatnot's page, structure only

## 1. Purpose

Saves a copy of Whatnot's seller page for the builders, at one press of the owner's (D12). The copy keeps the page's structure alone: every text is replaced with made-up text, and scripts, addresses, pictures and ids are dropped, before anything leaves the browser. It sends the copy nowhere: the owner gets a file, and adds it to the repository's `captures/` folder.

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

1. One press saves one file to the seller's computer, and nothing is sent anywhere.
2. The file holds no text that was on the page: no name, no message, no price, no title.
3. The file holds no script, no address, no picture and no id from the page.
4. The file still shows the page's structure: its elements, their roles and labels' places, and how they nest.
5. The owner can see the file is clean: it opens as plain text, and says at its top what was taken out.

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
