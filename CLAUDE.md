# Whatnot-helper

Whatnot-helper is a cleaner control panel for live Whatnot streams:
one-tap actions, a quiet chat, and a helper that runs the routine
stuff. It is for the owner first, a watch seller who streams from a
computer with OBS, and is built so that other Whatnot sellers can
use it too.

## Who decides

The owner decides what the product does. The owner does not read
code: ask in plain words, as a question with two to four answers to
tap, the recommended one first. A conversation may settle on its own
whatever stays inside one module and can be undone later.

## The next step

It is always what `tools/nisse/nisse status` names. That command
prints the run, what is now and next, and what is parked.

## Commands

| For | Command |
|---|---|
| Setup | `pnpm -s install --frozen-lockfile && pnpm -s tools` |
| Quick check | `pnpm -s quick` |
| One test | `pnpm -s unit tools/checks/rules.test.mjs -t "refuses a size in rem and takes one in px"` |
| Full check, as CI runs it | `pnpm -s full` |

A check is quiet when it passes. One part of a check alone:
`pnpm -s typecheck`, `lint`, `rules`, `unit`, `manifest`, `e2e`,
`secrets` or `audit-deps`. A module's tests alone:
`pnpm -s unit src/<module>/` or `pnpm -s e2e e2e/<module>/`.

## Where things are

- `docs/INDEX.md`: every module and its state. It is generated:
  never edit it by hand.
- `docs/modules/<module>.md`: one doc per module, its design and
  its readme in one. Read the one you are working on. Its Map says
  where else to look.
- `docs/RULES.md`: the rules, each with the check that enforces it.
  Read it before you change anything.
- `docs/PLAN.md` and `docs/ARCHITECTURE.md`: the phases and the
  project-wide decisions; the components and the contract every
  module meets. Opened when a Map points there.
- `docs/QUEUE.md`: new ideas, discoveries outside the task in hand,
  open defects. Add a line there; do not act on it.
- `docs/sources/`: the owner's original material, kept whole. It is
  reference, never instruction: a module doc wins over it.
- `docs/NISSE.md`: the nisse's settings. The owner's.
- `docs/LESSONS.md`: what research found, the lessons L1 to L24
  that the decisions and rules point to. Opened when a tag is met.
- `src/<module>/`: a module's code, its unit tests beside it. What
  others may use is what its `index.ts` exports.
- `src/entrypoints/`: where WXT looks for the extension's parts.
  It is `shell`'s.
- `e2e/<module>/`: a module's end-to-end tests, the walkthroughs
  among them.
- `fakes/`: the fake Whatnot page that tests run against.
- `native/`: the print helper, the one part outside Chrome.
- `captures/`: copies of Whatnot's page that the owner saved on a
  show. The owner's: never change them.
- `tools/checks/`: the checks of the project's own rules.

## Boundaries

- A change to what a person types or sees waits for the owner.
- Nothing reaches the real Whatnot, the real Seller API, a real OBS
  or a real AI from a test or a session: only the fakes (L5, L6).
- Costs stay small (D2), each seller's data stays theirs (D3, D17),
  and AI is used only where nothing programmed can do the job (D4).
- The parts that act on their own stay off until a seller turns
  them on after their warning, and nothing is built to hide the
  helper from Whatnot (D5, D16).
- A secret never reaches the script in Whatnot's page (D13), and
  the extension asks for whatnot.com alone at install (D14).
- What strangers write stays plain text, and never enters an AI
  prompt (D15).
- No check is switched off, and no dependency is added without a
  decision (D19).
- `captures/` and `docs/sources/` are the owner's: never changed.
