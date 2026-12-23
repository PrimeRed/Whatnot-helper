---
module: ai-vision
state: stub
kind: link
phase: 7
order: 3
depends: [secrets, router, types]
files: [src/ai-vision/**, e2e/ai-vision/**]
sources: [docs/sources/ai-note.md]
connectors: []
done_check: "pnpm -s unit src/ai-vision/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of ai-vision", size: S, state: todo}
  - {id: 2, kind: build, title: "the call, its fixed question and its plain answer", size: M, state: todo}
---

# ai-vision: an AI asked what watch is in a picture

## 1. Purpose

"we should also be diligent about what uses AI and what doesnt". The one place the helper calls an AI model (D4): it sends a picture and a fixed question with the seller's own key (D9), and gives back plain text. Nothing from chat or from Whatnot's page ever goes into the question (D15). It sits behind one interface, so that the provider can change (L16).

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

1. Given a picture, it gives back what watch it sees, or that it cannot tell.
2. What it takes in is a picture and nothing else: no text from chat or the page can reach the model.
3. Its answer is plain text of a capped length.
4. Without a key, it says what to set up, and the rest of the helper works.
5. Access to the AI provider is asked for when the seller turns it on (D14).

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
