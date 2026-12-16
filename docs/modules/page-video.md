---
module: page-video
state: stub
kind: page-reader
phase: 2
order: 3
depends: [types, lifecycle, page-health]
files: [src/page-video/**, e2e/page-video/**]
sources: [docs/sources/sketch-note.md]
connectors: []
done_check: "pnpm -s unit src/page-video/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-video", size: S, state: todo}
  - {id: 2, kind: build, title: "finding the video and placing it", size: M, state: todo}
---

# page-video: Whatnot's own video, placed in the helper's screen

## 1. Purpose

Finds Whatnot's own video picture in the page and places it in the centre of the helper's screen, whole and uncovered: "the video feed is 1080p or 720p vertical". It moves Whatnot's own player and never copies or records the picture.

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

1. The video shows in the helper's screen at its full height, in its 9:16 shape, for both 1080 by 1920 and 720 by 1280.
2. The picture is Whatnot's own player, moved: it keeps playing, and nothing of the helper's is drawn over it.
3. Back on Whatnot's own screen, the video is where Whatnot had it.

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
