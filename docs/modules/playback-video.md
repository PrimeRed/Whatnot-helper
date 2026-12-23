---
module: playback-video
state: stub
kind: feature
phase: 9
order: 3
depends: [playback, obs-link]
files: [src/playback-video/**, e2e/playback-video/**]
sources: [docs/sources/show-log-note.md]
connectors: []
done_check: "pnpm -s unit src/playback-video/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of playback-video", size: S, state: todo}
  - {id: 2, kind: build, title: "the recording beside the log, in step", size: M, state: todo}
---

# playback-video: OBS's recording beside the log

## 1. Purpose

"maybe even with a recorded version of the video". Plays the recording that OBS made of the show beside `playback`, in step with the log by the time of day (D20). The seller chooses the file from their disk. The helper records no video itself.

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

1. With a recording chosen, video and log play, pause and jump together.
2. They are in step within a second. Where the start of the recording is not known, the seller can move it until they are.
3. Without a recording, the log plays alone.
4. The file never leaves the computer.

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
