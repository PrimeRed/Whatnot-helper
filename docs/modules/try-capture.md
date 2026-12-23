---
module: try-capture
state: built
approved: 2026-12-22
kind: walkthrough
phase: 1
order: 8
depends: [types, lifecycle, router, store, fake-whatnot, shell, page-capture]
files: [e2e/try-capture/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-capture", size: S, state: landed}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: landed}
---

# try-capture: the first phase, walked through

## 1. Purpose

One test that does what the owner will do first: load the extension on the fake seller page, press Capture, and check that the saved copy holds nothing real. The owner's own try is both of these, private first: "I try it on a private show first to see it's safe, then capture again during a real show with chat and an auction running."

## 2. Behaviour

One end-to-end test, and one try by hand that no test can stand in
for (L5). No part of the built helper is this module's, and it
shows a person nothing of its own: every word that the test or the
owner reads on the page is `page-capture`'s.

**The walkthrough** is one test on the built helper, through
`shell`'s `loaded`, with the fake's standard show. It does in order
what the owner will do. It moves no clock but the fake's, and waits
for nothing but what the page shows, the mark and a download, and on
the first page for the answer to an ask of its own: by then the
script has started there, and a mark would show.

| Step, as the owner will | What the test then finds |
|---|---|
| Opens another page of Whatnot's, `addresses.elsewhere` | no mark |
| Comes to the show by the link in the page's top, with no load | the mark `on` |
| Presses Capture with the show at its start: three lines of chat, nothing on sale. It stands for the private show | one file saved |
| Lets the show run to 0:40, into its first auction | |
| Presses Capture again. It stands for the real show, with chat and an auction on | a second file saved |
| Opens each file and looks for what was on the page | nothing of the show |
| Has each file checked as a file of `captures/` | no finding |
| Counts what the browser asked for | no request from a press to its saved file, and no ask of another host from the first step to the last: the fake's `refused` is empty |

A press is `page-capture`'s `saved`: a real press of the button, and
the file as Chrome saved it. That the button is there is seen by
the press: the test holds no word of the box's. The two files may
bear one name, where both presses fall within one second: each
download is a file of its own all the same (tried), and the test
keeps them apart by their downloads.

**Nothing of the show** means that none of these is found under the
file's top, each sought whole, whether the show had come to it yet
or not: the title and the seller's name of `standard`, each item of
its line-up, the `who` and the `text` of each of its happenings, and
both of `planted`. The check of a file of `captures/` is the
project's own, `cleanCapture`, given the file's name in that folder
and its text.

**A copy and no blank.** An empty file would hold nothing of the
show either. So each file has one `video` among its lines, and the
second has more made-up texts than the first: an item is on sale
with its time left, where the page had said that nothing was.

**The owner's try** is line 4: the first time the helper meets the
real Whatnot, by the owner's own hand, in the owner's own Chrome,
once phase 1 is built. No test and no session reaches the real
Whatnot for it (L5): every step on Whatnot's page is the owner's. A
conversation tells the owner the steps in plain words, from this
table. The first open question asks whether it is the try the owner
meant.

| Step | The owner | And then sees |
|---|---|---|
| 1 | gets the helper into Chrome, the way the second open question settles | Chrome lists `Whatnot-helper` |
| 2 | starts a private show, and loads its page again | the Capture button in its corner, and Whatnot's page as ever |
| 3 | types a line in the chat, with a word of their own in it | the line in Whatnot's chat |
| 4 | presses Capture once | the box's line that a copy was made |
| 5 | opens the file from Chrome's downloads | plain text. Its top says what was taken out, and how many of each |
| 6 | searches the file for their shop's name, the show's title, a product's title and the word they typed | none of them |
| 7 | has the file added to `captures/`, the way the third open question settles | the file in the project, and the project's check passed |
| 8 | on a real show, with chat going and an auction on, presses Capture once | the box's line. Nothing more while live (D1) |
| 9 | after that show, does steps 5 to 7 again, and also searches for a buyer's name they remember | two copies in `captures/` |

A page that was open before the helper came into Chrome stays
without it until it is loaded again
([shell.md](shell.md#2-behaviour)). Where Chrome is set to ask where
each download goes, it asks at each press. A copy keeps the name it
was saved under, which holds its day and time: the later one is the
real show's. A file is added as it is or not at all: nobody mends a
copy.

**Where the try stops.** The owner tells a conversation, which
writes it under Defects in `docs/QUEUE.md`: each is put right by a
change to the helper. The try then goes on from step 1, with the
mended helper in the old one's place. By the way the second open
question recommends, that is the new zip's files in the same folder
in place of the old ones, a press of the reload arrow on the
helper's card at chrome://extensions, and Whatnot's page loaded
again.

| The owner sees | It means | The owner says |
|---|---|---|
| no Capture button on the show's page, after a load | the address that `shell` was built to take is not this show's page: a fault of `shell`, whatever its first open question was answered | what the address bar shows, the show's own code left out |
| the button on top of something of Whatnot's | the corner that was chosen is not free: a fault of `page-capture` | which corner is |
| the box's line that no copy was made | the helper kept nothing: a fault of `page-capture` | that it happened, and on which show |
| something real in a file: a name, a message, a price, a title, an address | the copy is not clean: a fault of `page-capture`. That file is added nowhere, and no real show is captured before the fix | what kind of thing it was, and what stands beside it in the file |
| Whatnot's page not as ever while the helper is on | the helper is in its way (D10). The owner switches the helper off in Chrome's list and loads the page again | what was missing, slow or stuck |

**What it leaves to others.**

- The button, its words, the file and its top: `page-capture`.
  Which address is a show's: `shell`.
- The fake's page from the two copies, and which copy it takes:
  `fake-from-capture`, whose design wants them in `captures/` first
  (`docs/QUEUE.md`).
- The try that ends each later phase: that phase's walkthrough. How
  the helper comes into the owner's Chrome is settled here once
  (`docs/QUEUE.md`).

## 3. Interface

It has no face: nothing imports it, and it adds nothing to the
built helper. It is one file,
[walkthrough.spec.ts](../../e2e/try-capture/walkthrough.spec.ts),
with one test. What it uses of others, each by its path:

```ts
loaded()                                // e2e/shell/loaded.ts: the built helper, the fake attached, behind `nowhere`
saved(page)                             // e2e/page-capture/saved.ts: presses Capture, and reads what Chrome saved
addresses, standard, planted            // fakes/whatnot/index.ts
cleanCapture(file, text)                // tools/checks/rules.mjs, called in a `node` of its own
```

`Loaded`'s `mark` and `fake` give the mark and `refused`, its
`inScript` the ask on the first page, and the fake's `Tab` gives
`to`. The owner's try has no interface but the
steps above.

## 4. Acceptance

Lines 1 to 3 are proved together by the one test, on the built
helper in Playwright's own Chromium. Line 4 is the owner's, after
phase 1 is built, and no slice's: with it the phase ends
([PLAN.md](../PLAN.md#phases)).

1. The extension loads on the fake seller page. A tab that opens `addresses.elsewhere` bears no mark. After a press of the link in the fake's top, with no load, the page bears the mark `on`, and the Capture button is there to press: the first press of line 2 saves its file. Proved by `e2e/try-capture/walkthrough.spec.ts`.
2. Pressing Capture saves a file, and the browser asks for nothing as it does. A real press with the show at its start saves one file, and a second press with the show at 0:40 saves a second, each a download of its own. From each press to its saved file the browser makes no request, counted by the test as `page-capture`'s line 7 counts it. From the first step to the last no other host was asked for anything: the fake's `refused` is empty. Proved by `e2e/try-capture/walkthrough.spec.ts`.
3. No name and no message of the fake show is in the file. In each of the two files, under its top: no title, no seller's name, no item, no `who` and no `text` of `standard`, and neither of `planted`, each sought whole. `cleanCapture` finds nothing in either, taken as a file of `captures/`. Each is a copy and no blank: it has one `video` among its lines, and the second has more made-up texts than the first. Proved by `e2e/try-capture/walkthrough.spec.ts`.
4. The owner has saved a copy on a private show and checked it clean, then one on a real show with chat and an auction running, and both are in `captures/`. On main, `captures/` holds two files that the owner saved by the steps of "The owner's try": the earlier on a private show, the later on a real show while chat ran and an auction was on. The owner has read the top of each, searched each for names of their own, and found none. `pnpm -s rules` passes with both. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-22, save where a row says otherwise, and each can be undone
later. What the owner does in the try is not among them: those are
open questions.

| Decision | Why | What else was considered |
|---|---|---|
| The walkthrough takes two copies in one test: at the show's start, and at 0:40 with chat and the auction on. Taken, and kept, as the owner answered on 22 December 2026. | It is the owner's try on the fake, private first. The second copy is of a page that changes under the press, and has to follow the show while it holds none of its words. | One copy, as the draft had it: `page-capture`'s line 8 again, at one moment. |
| It comes to the show by a move from another page of Whatnot's. Taken, and kept, as the owner answered on 22 December 2026. | A seller comes to a show from Whatnot's other pages ([shell.md](shell.md#5-decisions)). On that path `lifecycle`, `shell` and `page-capture` have to work together, which no test of one of them shows. | A load of the show's address: what `page-capture`'s own tests do. |
| It presses through `page-capture`'s `saved`, and holds no word of the box's. Taken, and kept, as the owner answered on 22 December 2026. | One home for the button's word and the lines, which the owner may still change ([page-capture.md](page-capture.md#7-open-questions)). They are proved there, and a press that saves a file shows that the button is there. | Finding the button by its word, and reading the line: the words in two places. |
| It looks for the show's words under the top, each whole, and holds each file to being a copy. Taken, and kept, as the owner answered on 22 December 2026. | `standard` holds every name and word the page shows ([fake-whatnot.md](fake-whatnot.md#5-decisions)). The top is the helper's own words. A search that finds nothing proves nothing of an empty file. | The whole file. A show of its own, in words that could be nothing else. |
| It moves no clock but the fake's, and waits only for the mark and for a download. Taken, and kept, as the owner answered on 22 December 2026. | Playwright's clock moves no timer of the page's script (`docs/QUEUE.md`), so a test waits for what the page shows. The helper has two timers in this phase: `lifecycle`'s look once a second, which may be what sees the move, and the ten seconds of the box's line, which the walkthrough does not read. Two presses in one second give one name and two files (tried). | Waiting out the ten seconds. Waiting for the next second, for two names: a wait for time. |
| On the first page the test asks the background part something from the script's world, and looks for the mark once the answer is there. Taken, for review, on 2026-12-23. | Straight after a load the script may not have started: no mark would prove nothing, and a press of the link could come before the script, which would then start on the show's page and see no move. `shell`'s own test of a page with no mark waits the same way. | Looking for the mark straight after the load. A wait for time. |
| The test has a way of its own to `cleanCapture`, the same few lines as in `page-capture`'s test of its line 8. Taken, for review, on 2026-12-23. | There they are private to that test, and another module's files are not this slice's to change. A shared one waits in `docs/QUEUE.md`. | Importing that test's file: its own tests would run here too. |
| Line 4 stays by hand, and its steps are this doc's. Taken, and kept, as the owner answered on 22 December 2026. | No builder can sign in to Whatnot, and no session may reach it (L5). The owner asked for this try, in these two steps. | A trial that a session runs: it would reach the real Whatnot. |

## 6. Map

- [PLAN.md, Phases](../PLAN.md#phases): the line that ends phase 1,
  which lines 3 and 4 meet.
  [PLAN.md, Decisions](../PLAN.md#decisions): D12 for what a copy
  is and whose `captures/` is; D1, D3, D10.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L5.
- [page-capture.md](page-capture.md): Presentation for every word
  the owner reads; "The copy" and "Its form" for what is under a
  file's top and what a made-up text is; lines 7 and 8, which this
  walkthrough puts together; its Map for how a test hands a file to
  `cleanCapture`; `saved` under Interface.
- [shell.md](shell.md): `loaded` and what it gives; the mark; line 4
  for a move; "What a person sees" for how Chrome lists the helper.
- [fake-whatnot.md](fake-whatnot.md): the two screens and the link
  between them; the standard show's table; `to`, `refused`,
  `planted`.
- [tools/checks/rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture`, and that `pnpm -s rules` reads every file of
  `captures/`.
- [playwright.config.ts](../../playwright.config.ts) and
  [eslint.config.js](../../eslint.config.js): one worker, no second
  try, no wait for a fixed time.
- The shelf holds nothing for this module. The owner's words on the
  try are under Purpose.

## 7. Open questions

### Is this the try you meant? First on a private show: you press Capture once, open the saved file, read its top, and search it for your shop's name, the show's title, a product's title and a word you typed in the chat yourself. If none of them is in it, the file is added to the project. Then on a real show, with chat and an auction running: one press and nothing more while live. After the show you look at that file the same way, search it for a buyer's name you remember as well, and it is added too.

Decided: Yes, and a conversation looks through each copy with you before
  it is added, by the owner, 22 December 2026.

- Yes, this try (recommended): on the private show no names are at
  risk but your own, and your own search is what shows you that a
  copy is safe before anyone else can read it. While live it is one
  press.
- Yes, and a conversation looks through each copy with you before
  it is added: you tell it which names to look for, it searches
  the file as well, and tells you what it found.
- Other: answer in your own words what you would do differently.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### How do you get the helper into your own Chrome for the try, before it is in the Chrome Web Store?

Decided: A conversation hands you a zip file, by the owner, 22 December
  2026.

- A conversation hands you a zip file (recommended): you ask a
  conversation of this project for the helper to try. You unpack
  the zip into a folder that stays where it is. In Chrome you open
  chrome://extensions, switch on "Developer mode", press "Load
  unpacked" and choose that folder. It costs nothing, and nothing
  new has to be built for it. For a newer helper you get a new zip
  the same way, put its files in that folder in place of the old
  ones, and press the reload arrow on the helper's card.
- A zip that waits on GitHub: each change that lands leaves the
  newest helper as a download on the project's GitHub page. You
  fetch it yourself and load it the same way. It needs a change to
  the project's automatic checks first, which a coder should look
  over.
- The Chrome Web Store, as a private item for you alone: one press
  to install, and it updates by itself. Google asks 5 dollars once,
  each new version waits for the store's review, and the store
  listing that is planned for the last phase has to be made first.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### How do your saved copies get into the project's `captures/` folder? The project is public: once a copy is in it, anyone can read it, and it cannot be taken back.

Decided: You hand each file to a conversation, by the owner, 22 December
  2026.

- You hand each file to a conversation (recommended): you attach
  the file in a conversation of this project and say that it is a
  saved copy. The conversation runs the project's own check on it
  before anything is public, adds it exactly as it is, and tells
  you when it is in. A copy that fails the check is not added, and
  you are told why. No conversation ever changes a copy.
- You upload each file yourself on GitHub: on the project's page
  you press "Add file", then "Upload files", choose the folder
  `captures`, and confirm. GitHub then makes a pull request of it,
  which you merge once its check is green. No conversation sees
  the file, but the project's check runs only after the file is
  public.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-23, in one build slice after the design of
2026-12-22. What both settled is in the sections above. Line 4, the
owner's try, is still to come.
