---
module: try-quiet-chat
state: approved
approved: 2026-12-23
kind: walkthrough
phase: 2
order: 8
depends: [shell, fake-whatnot, fake-from-capture, page-health, page-video, screen, page-chat, quiet-chat, questions]
files: [e2e/try-quiet-chat/**]
sources: []
connectors: []
done_check: "pnpm -s e2e e2e/try-quiet-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of try-quiet-chat", size: S, state: landed}
  - {id: 2, kind: build, title: "the walkthrough test", size: S, state: todo}
---

# try-quiet-chat: the second phase, walked through

## 1. Purpose

One test that does what a seller does with the new screen and the quiet chat on a fake show, start to end. With it goes the owner's own try on a show, which ends phase 2.

## 2. Behaviour

One end-to-end test, and one try by hand that no test can stand in
for (L5). No part of the built helper is this module's, and it
shows a person nothing of its own: every word that the test or the
owner reads is `screen`'s, `quiet-chat`'s, `questions`' or
`page-health`'s.

**The walkthrough** is one test on the built helper, through
`shell`'s `loaded`, in a window 1920 by 950. The fake draws the
project's own make, so the page has the structure of the owner's
latest copy, and plays its standard show into it. Here the built helper, with every part of phase 2,
first meets that structure. It does in order what a seller will. It moves no clock but the fake's, and waits for nothing but
what the page shows.

| Step, as a seller will | What the test then finds |
|---|---|
| Opens another page of Whatnot's, `addresses.elsewhere` | no mark, and no screen of the helper's |
| Comes to the show by the link of the fake's other screen, with no load | the mark `on`. The helper's screen, come as `screen` has it for a first time. The video in the centre, playing. In the chat the show's first message and its notice, and not its join |
| Lets the show run to its end at 2:00, in four steps or more, one of them over the ten joins at one time | after each step the chat holds the show's messages and notices so far, and nothing else. The video plays on |
| Looks at the questions under the chat | a row for each message of the show that asks, in `questions`' order |
| Ticks the first of them | that row is gone, the others stand, and the chat is as it was |
| Presses the switch | Whatnot's own screen: the helper's is out of sight, and the fake's page lies open beside the video's place |
| Presses the switch once more | the helper's screen as it was left: the video, the chat, the questions without the ticked one |
| Counts what the browser asked for, and what the `video` heard | no page after the first, no other host, no `pause` |

**The helper's screen comes** as
[screen](screen.md#2-behaviour) has it for a seller who never saw a
show with the helper, since `loaded` starts with an empty profile:
by itself, with no press.

**The video in the centre** means the `video` of the fake's page:
its box has its middle at the window's, from left to right, and is
upright, 9:16, each to within a pixel; it is as high as `screen`'s
layout has the video's place in that window; and a picture of the
screen shows the fake's picture at the box's middle, so nothing
lies over it. Playing means not paused, with its time moving on.

**The chat** is read as a person reads it, as text: the helper's
screen has one `log`, which is `quiet-chat`'s list. Its text, the
white space left out, has to be that of the lines the show has
given by then, in the show's order, each once: a message's `who`
and then its `text`, a notice's words, the notice that names a
sale's winner among them as the fake words it. A join's line would
be more text than that, and so would a line shown twice. By 2:00 the show has posted 20 joins
or more, ten of them in one step, and none shows. The message whose
only word is "joined" shows, and the one that would be markup shows
as its own characters (D15).

**The questions** are held to [questions' rule](questions.md#2-behaviour),
as the owner settled it: at 2:00 the rows are the three messages of
`standard` whose `asks` is set, one of them with no question mark,
the oldest on top. The tick is a real press, on the top row. The ticked question's line stays in the chat: a tick takes
nothing from it.

**The switch and back.** What lies at a point beside the video's
place is the helper's own element while its screen shows, and an
element of the fake's page once it does not (tried). The point is
clear of the corner's box, which stays on both screens. The test asks
the page what lies there, and presses nothing: a later phase puts
controls at such a point, and the picture is the handle by which the
video is dragged. On Whatnot's own screen the `video`
has another box than in the centre, and plays. Nothing is loaded
for either press: the chat and the ticks are held in the page, so
they are as they were left.

**What it does not walk through.** A fault: no part is off on this
path, and the line that says one is off comes after five seconds of
the helper's own timer, which no test can move (Decisions). A
reload, `Show joins`, `Swap sides`, the video's moving, `Undo`, the
list while it is scrolled back: each is proved in its module's own
tests. Lines that come while Whatnot's own screen shows: `questions`
proves its half, and `quiet-chat` has only tried its own
(`docs/QUEUE.md`).

**The owner's try** is line 5: the first time the helper's screen
meets the real Whatnot, by the owner's own hand, in the owner's own
Chrome, once phase 2 is built. No test and no session reaches the
real Whatnot for it (L5). A conversation tells the owner the steps
in plain words, from this table, with each button's word as its
module's doc then has it. The switch, here by the word it bears, is
the corner's second button: Capture is the first
([screen](screen.md#2-behaviour)). The owner settled on a
private show first and then a real one; step 6 was added since
(Decisions).

| Step | The owner | And then sees |
|---|---|---|
| 1 | gets the newer helper into Chrome, the way [try-capture](try-capture.md#7-open-questions) settled: a zip from a conversation, its files in the old ones' place, the reload arrow on the helper's card | Chrome lists `Whatnot-helper` |
| 2 | starts a private show, with OBS sending the picture, and loads its page again. Where Whatnot's own screen shows, presses `Helper (F2)` in the bottom left corner | the helper's screen: the video in the middle, whole; the chat on one side and the questions under it; the buttons in the bottom left corner |
| 3 | presses `Whatnot (F2)` in the same corner | Whatnot's page as ever, the video where Whatnot has it, and the helper's buttons in the corner |
| 4 | types a question into Whatnot's chat, with a question mark, and presses `Helper (F2)` | the helper's screen, with that line in the chat, once, and among the questions |
| 5 | ticks it | it is gone from the questions, and still in the chat |
| 6 | takes hold of the picture and drags it left, then right, and double-clicks it | the video goes with the mouse at its full height, plays on, and stays where it is let go, with the two sides sharing the rest. After the double-click it is in the middle again |
| 7 | on a real show, runs the show with the helper's screen open | the video in the middle, where step 6 left it, until they drag it. Each message at the chat's foot as it comes, once. No "joined" line while viewers come in |
| 8 | answers questions aloud, and ticks each off | each gone from the questions at its tick |
| 9 | goes to Whatnot's own screen to write in the chat, and to end the show (D10) | one press each way, and nothing lost on the way back |
| 10 | after the show, tells a conversation what they saw | the try written down, as line 5 has it |

The helper's screen has no box to type in before phase 3: steps 4
and 9 are how a seller writes until then. A page that was open
before the newer helper came is loaded again
([shell.md](shell.md#2-behaviour)).

**Where the try stops, and what to watch for.** The owner tells a
conversation, which writes each fault under Defects in
`docs/QUEUE.md`, and each thing to weigh under its ideas. The
project is public: no viewer's name and no word of a viewer's is
written into it (D3). The owner says what kind of line it was, in
words of their own. Where the helper's band says that it cannot
find something, the owner also presses Capture once: that copy
shows the builders what Whatnot's page has there (D12).

| The owner sees | It means | The owner says |
|---|---|---|
| Whatnot's page and no helper's screen, after a load, and no button in the corner | `shell` has not taken the page for a show's | what the address bar shows, the show's own code left out |
| the middle empty, or the band's line that names the video | `page-video` has not found Whatnot's video, or not one alone ([its line 6](page-video.md#4-acceptance)) | whether OBS was sending, and whether the show was live |
| the chat empty, or the band's line that names the chat | `page-chat` has not found Whatnot's chat ([its line 6](page-chat.md#4-acceptance)) | whether the show was live yet |
| the chat standing still while Whatnot's own moves | Whatnot adds its new lines at the other end | that it did |
| a "joined" line among the messages, or messages that show as Whatnot's own notices do | a join, or a message, is made another way than the copies showed | how such a line reads, the name left out |
| a line twice | Whatnot's chat takes lines out and puts them back | whether it was after a visit to Whatnot's own screen |
| a question that was not listed, or a line listed that asks nothing | `questions`' rule, tried on no real chat before | what kind of line it was, and how often |
| two questions gone at one press; a line so long that it fills the chat; a scrollbar of Whatnot's beside the helper's screen | each was to be watched for here | that it happened |
| the video not following the mouse, jumping, pausing, or moving when they did not mean it to | Whatnot's page does something at such a press that the fake does not, or 6 px is too little before it moves | what the hand did, and what the video did |
| nothing that told them the video can be dragged | the mouse's open hand is not enough | whether another seller would find it |
| that they went to Whatnot's own screen often, to write | typing may be wanted before phase 3 | how often, and whether it was in the way |
| Whatnot's page not as ever on its own screen | the helper is in its way (D10). The owner switches the helper off in Chrome's list and loads the page again | what was missing, slow or stuck |

A fault is put right by a change to the helper, and the try goes on
from step 1 with the mended helper.

**What it leaves to others.**

- Every word, every control and every fault's line: `screen`,
  `quiet-chat`, `questions`, `page-health`. That the make is of the
  owner's latest copy: `fake-from-capture`.
- `shell`, `screen` and `questions`: what Interface asks of each.
- A box to type in: `chat-box`, in phase 3. The try that ends
  phase 3: `try-run-next`.

## 3. Interface

It has no face: nothing imports it, and it adds nothing to the
built helper. It is one file,
`e2e/try-quiet-chat/walkthrough.spec.ts`, with one test, which
slice 2 writes. What it uses of others, each by its path:

```ts
loaded({ make })                  // e2e/shell/loaded.ts: the built helper, the fake attached with that make, behind `nowhere`
addresses, standard               // fakes/whatnot/index.ts
make.json                         // fakes/captured/: the project's own make, read as data
helperScreen(page): Locator       // e2e/screen/hands.ts: the helper's screen, in sight only while it shows
theSwitch(page): Locator          // e2e/screen/hands.ts: the switch, on whichever screen shows
openQuestions(page): Locator      // e2e/questions/hands.ts: the rows of the open questions, from the top
tickOf(row: Locator): Locator     // e2e/questions/hands.ts: that row's tick
```

- `Loaded`'s `mark` and `fake` give the mark and `refused`, and the
  fake's `Tab` gives `to`.
- `make` in `loaded`, and the two files of hands, are in their
  modules' designs under these names. `loaded` has its `make`
  already; the hands come with the slices that build `screen` and
  `questions`, and slice 2 takes them as it finds them. A hand gives a
  locator of Playwright's and holds its module's words, as
  `page-capture`'s `saved` does for Capture.
- The chat's list it finds itself, as the one `log` of the helper's
  screen. The words of a sale's notice are the fake's own, and no
  happening of `standard`: the test takes them from the fake's face,
  where `fake-whatnot` 3 gives them for the tests of `page-chat`
  and `quiet-chat`, which need them too, and else reads them in the
  fake's own chat on the page. It never writes them out itself.
- The owner's try has no interface but the steps above.

## 4. Acceptance

Lines 1 to 4 are slice 2's: proved together by the one test, on the
built helper in Playwright's own Chromium. It is built once
`shell` 2, `fake-from-capture` 2, `page-video` 2, `screen` 3,
`page-chat` 2, `quiet-chat` 2 and `questions` 2 have landed, with
what Interface asks of `shell`, `screen` and `questions`: handed
the slice before that, a helper reports it blocked. Line 5 is the
owner's, after phase 2 is built, and no slice's: with it the phase
ends ([PLAN.md](../PLAN.md#phases)).

1. The helper's screen opens on the fake show, with the video in the centre. A tab that opens `addresses.elsewhere` bears no mark, and the helper's screen is not in sight. After a press of the link there, with no load, the page bears the mark `on` and the helper's screen comes into sight by itself. The `video`'s box then has its middle at the window's, from left to right, is upright 9:16, each to within a pixel, and is as high as `screen`'s layout has the video's place in a window 1920 by 950. A picture of the screen shows the fake's picture at that box's middle. The `video` is not paused, and its time moves on. Proved by `e2e/try-quiet-chat/walkthrough.spec.ts`.
2. The chat shows no "joined" line while the fake show posts many. With the show at its start, and after each of four steps or more to 2:00, one of them over the ten joins at one time: the text of the helper's one `log`, its white space left out, is that of the show's messages and notices so far, in order, each once, a message as its `who` and then its `text`, with the notice that names the first sale's winner among them, and nothing else. At 2:00 the show has posted 20 joins or more. The message whose only word is "joined" is in the list, and the one that would be markup as its own characters. Proved by `e2e/try-quiet-chat/walkthrough.spec.ts`.
3. A question from the fake chat is ticked off. With the show at 2:00 the questions' rows are the three messages of `standard` whose `asks` is set, the oldest on top, each with who asked and its words. After a real press of the top row's tick that row is gone, the others stand in their order, and the chat's list is as it was, the question's own line in it. Proved by `e2e/try-quiet-chat/walkthrough.spec.ts`.
4. One press goes back to Whatnot's own screen. After one press of the switch the helper's screen is out of sight; what lies at a point beside the video's place, which was the helper's element before, is an element of the fake's page, asked of the page with no press; and the `video` has another box than in line 1, and plays. After one more press the helper's screen shows as it was left: the video as in line 1, the chat's list as at 2:00, the questions as after the tick. From the first step to the last the `video` heard no `pause`, the fake was asked for no page after the first, and its `refused` is empty. Proved by `e2e/try-quiet-chat/walkthrough.spec.ts`.
5. By hand, the owner: the same on a real show. The owner has done the steps of "The owner's try" with the built phase 2 in their own Chrome. On a real show the helper's screen showed with the video in the middle, no "joined" line showed in its chat while viewers came in, a question was ticked off, and one press went back to Whatnot's own screen. A conversation has written the day and what the owner saw as an entry under Built here, and each fault as a line under Defects in `docs/QUEUE.md`, with no viewer's name and no viewer's word in either. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-23, and each can be undone later. What the owner does in
the try is the owner's answer, under Open questions, but for the
last: the look after `screen`'s added a step to it.

| Decision | Why | What else was considered |
|---|---|---|
| The walkthrough runs on the project's own make, with the standard show, through `loaded`. Taken, and kept, as the owner answered on 23 December 2026. | `page-chat`'s finder is written from the owner's copies, and nothing holds it to the hand-made page ([page-chat.md](page-chat.md#5-decisions)). Each feature proves its chat from a bundle with no extension. `standard` holds the hard lines. | The hand-made page: no chat is read there. A show of its own: the hard lines written again. |
| It comes to the show by a move from another page of Whatnot's, and takes the screen that `screen` shows a first time. Taken, and kept, as the owner answered on 23 December 2026. | A seller comes to a show from Whatnot's other pages ([shell.md](shell.md#5-decisions)). On that path every part of phase 2 has to work with the others on the make's page, which no test of one of them shows. | A load of the show's address: what the modules' own tests do. |
| It presses with hands that `screen` and `questions` give, reads the chat by its role, and holds no word of the helper's. Taken, and kept, as the owner answered on 23 December 2026. | One home for each word ([try-capture.md](try-capture.md#5-decisions)). The owner may change a button's word after the very try that ends this phase. A slice of `screen` that changes one could not land if this test held it: the full check runs this test, and its file is another module's. The chat's text needs no word of the helper's. | Finding each control by its role and its name, as Presentation has them: the words in two places. A hand of `quiet-chat`'s too: a look more, for a list that a role finds. |
| It lets the show run to its end before the tick, and reads the chat after each step. Taken, and kept, as the owner answered on 23 December 2026. | When the show asks each question is `fake-whatnot` 3's to write. At 2:00 all are asked, and every join has come. | A tick in mid-show, and lines that come while Whatnot's own screen shows: `questions`' line 6 proves its own half. |
| The chat is held to its whole text, and the questions to the rule as the owner settled it. Taken, and kept, as the owner answered on 23 December 2026. | One comparison then refuses a join, a line twice, a line lost and a word of the helper's among the lines. `standard` marks each message that asks by the rule. | Looking for the word "joined": a word of `quiet-chat`'s, and the show has a message that reads so. |
| It goes to Whatnot's own screen and back in one page, with no reload, and walks through no fault. Taken, and kept, as the owner answered on 23 December 2026. | Which screen a reload brings, and that ticks do not outlive one, the owner has settled in `screen` and `questions`, whose own tests prove them: with no reload the test leans on neither. What it does lean on the owner has settled: which screen shows first, the order of the questions and their rule. A fault's line needs five real seconds of a timer that no test can move (`docs/QUEUE.md`), and `screen`'s line 7 proves it through `loaded`. | A reload in mid-show. The video removed and restored, as `docs/QUEUE.md` offered. |
| Line 5 stays by hand, its steps are this doc's, and nothing of a viewer's is written down. Taken, and kept, as the owner answered on 23 December 2026. | No builder can sign in to Whatnot, and no session may reach it (L5). What six designs left to this try is gathered in one table. The project is public (D3). | A trial that a session runs. The lines that went wrong, quoted. |
| `depends` gains `shell` and `fake-whatnot`. Taken, and kept, as the owner answered on 23 December 2026. | It imports `loaded` and the fake's face. | The list as it stood. |
| The owner's try names the switch by its word, and has a step for dragging the video, on the private show. Taken, for review, on 2026-12-23. | `screen` has Capture first in the corner now, so "the first button" would make a copy and not switch. The video's moving (D23) is built in phase 2 by `screen` 4, and meets Whatnot's real page first in this try. It adds a minute with nobody watching. Line 5 stands as it was. | "The corner's second button": wrong again once `stop-all` fills the corner. No step: the first drag on Whatnot's page is then in mid-show. |

## 6. Map

- [PLAN.md, Phases](../PLAN.md#phases): the line that ends phase 2.
  [PLAN.md, Decisions](../PLAN.md#decisions): D10, D15, D3, D12,
  D1. [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L5.
- [try-capture.md](try-capture.md): the pattern of a walkthrough's
  doc and test; how the owner gets a newer helper, and how a copy
  is handed over.
- [screen.md](screen.md): "The two screens", "The switch", "Which
  shows first", "Moving the video", and the layout's table for the
  video's place and the corner's box. [quiet-chat.md](quiet-chat.md): "What shows", and
  that the list is a log. [questions.md](questions.md): "Which line
  asks", "A tick". [page-health.md](page-health.md#presentation):
  the band's line.
- [page-video.md](page-video.md), [page-chat.md](page-chat.md): line
  6 of each, and what a reader does where it finds nothing.
- [shell.md](shell.md): `loaded` and what it gives; the mark.
  [fake-whatnot.md](fake-whatnot.md): the standard show's table,
  "A make", the other screen and its link, `to`, `refused`.
  [fake-from-capture.md](fake-from-capture.md): `make.json`.
- [eslint.config.js](../../eslint.config.js): no wait for a fixed
  time, and no `if` in a test.
- The shelf holds nothing for this module.

## 7. Open questions

### Is this the try you want for the new screen and the quiet chat? You get the newer helper as you got the first: a conversation hands you a zip. First on a private show, with OBS sending your picture: you look at the helper's screen, go to Whatnot's own screen with the first button in the bottom left corner, type a question into Whatnot's chat yourself, come back with the same button, see your line in the chat and among the questions, and tick it off. Then on a real show: you run the show from the helper's screen, see that no "joined" line shows while viewers come in, tick questions off as you answer them, and go to Whatnot's own screen whenever you want to write in the chat, and to end the show. Should the helper say that it cannot find something, you press Capture once. Afterwards you tell a conversation what you saw. No viewer's name and no viewer's message is written into the project.

Decided: Yes, a private show first, then a real one, by the owner, 23
  December 2026.

The button that the question calls the first has since become the
second: "The owner's try" names it by its word, and has a step more.

- Yes, a private show first, then a real one (recommended): on the
  private show you see with nobody watching that the video, the
  chat and the way back work on Whatnot's real page, which the
  builders have never seen. On the real show you then only watch
  for what a private show cannot have: viewers who come in, and
  their questions.
- Yes, but on a real show at once: this part only changes what you
  see, and Whatnot's own screen is one press away. It is one show
  sooner, and the first fault meets you while live.
- Other: answer in your own words what you would do differently.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of try-quiet-chat (2026-12-23).** Every section
written, from the plan's line for phase 2, the designs this one
stands on, the pattern of `try-capture`, and nine lines of
`docs/QUEUE.md` that waited for this design. No code landed. Tried
outside the repository, in Chromium 159 with Playwright 1.63.0,
behind a proxy that led nowhere, on a made-up page with a stand-in
for the helper's screen, a dialog in an open shadow root with the
`video` lifted over it: Playwright found the dialog, the `log` and
a row's button by their roles, and read the log's text, markup as
its own characters; the page gave the helper's element for a point
beside the video, and an element of its own once the dialog was
down; through two switches the `video` heard no `pause`. The five draft lines
stay five, each made observable. `depends` gained `shell` and
`fake-whatnot`; the done-check stays. Three lines left
`docs/QUEUE.md`, taken in here, six there were put right, and two
went there.

affects: shell, screen, questions

**The look after screen's (2026-12-23).** `screen` put Capture first
in the corner and lets the seller drag the video: the owner's try
follows both, by the last decision. Where the owner has answered
since the design, the doc says what was settled, in lines 1 and 3
too, and the hands it asked for are in their modules' designs. The
walkthrough's steps stand: it presses the switch by its hand,
wherever that is in the corner. Nothing was tried anew.
