---
module: quiet-chat
state: approved
approved: 2026-12-23
kind: feature
phase: 2
order: 6
depends: [types, lifecycle, shell, store, page-health, screen, page-chat, fake-whatnot, fake-from-capture]
files: [src/quiet-chat/**, e2e/quiet-chat/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/quiet-chat/ && pnpm -s e2e e2e/quiet-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of quiet-chat", size: S, state: landed}
  - {id: 2, kind: build, title: "the chat, the joins left out, the switch", size: M, state: todo}
---

# quiet-chat: the chat without the joins

## 1. Purpose

"the chat has constant "join" messages cluttering the chat feed so i keep having to scroll back to find stuff". Shows the chat with the "joined" lines left out, so that real messages stay on screen. A switch shows the joins again. It only changes what the seller sees: nothing is posted, and Whatnot's own chat is untouched.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills `screen`'s place `chat` with a chat of its own, drawn from
what `page-chat` tells. It reads nothing of Whatnot's page itself,
changes nothing there, posts nothing and uses no AI (D4).

**At its start** it asks `screen` for the place. Answered `taken`
or `none`, it does no more: no chat is read, and nothing is asked.
Otherwise it draws the head and the list, asks `store` for its item
(Data and state), and hears `page-chat`'s `read` and
`page-health`'s `health`.

**What shows.** The head, with the switch and the count, and under
it the list, the oldest line on top:

| A line of kind | Shows |
|---|---|
| `say` | always: the name, then the words |
| `notice` | always: its words, dimmer |
| `join` | only while the switch is on: the name, then the helper's own word `joined`, dimmer |

A line stands where it came, among the others. Every name and every
word of a viewer's is put in as text (D15): what would be markup
shows as its own characters, an address is no link, and no part of
a line is a picture or a control. A name and a line's words are
each a run of their own: a sign in one that turns the direction of
writing reaches neither the other nor the helper's own word
(tried). A long word breaks at the list's edge, and a line shows
whole, however long.

**The switch and the count.**

| `Show joins` is | The list shows | The count |
|---|---|---|
| off, as at first | messages and notices | says how many joins were left out since the chat began |
| on | the joins too, each where it came | is not shown |

A press turns the switch, and so does Space, and each turn is
saved. Until `store` has answered it is off, and an answer that
says on is a turn like any other, which is not saved. With a reason
in the answer's place it is off too, and nothing is said. Where a save
fails, the turn holds for this page, and the notice says so until
the next turn (Presentation). A join that comes while the switch is
on is counted as well, so the count is right once it is off again.

**Following and reading.** The list is in one of two states:

| The list is | When | A line that comes | The seller sees |
|---|---|---|---|
| following | at first; after a press of the button; whenever a scroll leaves the list at its end | is put at the end, and the list is at its end again before it is next drawn | the newest line at the foot |
| reading | whenever a scroll leaves it anywhere else: by the wheel, a drag or a key | is put at the end, out of sight. No line in sight moves | the lines scrolled to, and the button, which counts the lines that came since and show |

- The end is the list scrolled as far as it goes, to within 2 px.
  Only a scroll of the seller's changes the state: one that comes
  of the module's own drawing is none.
- The button stands over the list's foot while it is reading. Its
  press makes the list follow, with the focus on the list.
- While following, the list is at its end again after each drawing
  of the module's own, a turn of the switch among them: joins put
  in among the lines in sight left the newest 198 px under the
  foot, by a scroll of Chrome's own (tried). So too whenever its
  place changes its size: under a line of the notice, where a lower
  place hid the newest lines, and when the helper's screen comes
  back, where the list stood as it had when the screen left (both
  tried). While reading, a turn of the switch, a lower place and
  the screen's going and coming leave the first line in sight where
  it is (tried).

**How much it holds.** The last 1,000 messages and notices, and the
joins that came since the oldest of them, 1,000 at most: as a line
comes, the oldest goes. While the list is reading, none goes until
there are 5,000 of either. Then the oldest go, and those in sight
stay where they are (tried). Back at following, it is cut to the
thousand at once. The lines are held in the page alone, as what the
list shows: nothing of the chat is saved or sent (D3, D17), and all
of it goes with the page.

**The chat, as it is told.**

| It hears | It does |
|---|---|
| nothing yet | The list is empty, and says nothing. |
| `stood` | Begins anew: the list is what stands, the count is that of the joins among it, and it follows. Each later `stood` does the same: `page-chat` cannot know a line again, so none is kept from before and none shows twice. |
| `came` | Adds the lines, in one drawing. |
| from `health`, that the chat is off | The lines stay, and a line above the list says that nothing new shows (Presentation). It goes once `health` says otherwise. |

With the chat found and no line to show, the list says so
(Presentation).

**When its life ends** the place is empty, and nothing of the
module's is set.

**What it leaves to others.**

- Finding the chat and telling a join: `page-chat`. Which lines ask
  something: `questions`. Posting, and a box to type in:
  `page-post`. Until then the seller types on Whatnot's own screen.
- Where the place lies, its size, the shared look and the notice:
  `screen`. A key for the switch: `shortcuts`. The switch on the
  settings page too: `settings`.
- Bringing a line into sight by its number, as from a question; a
  mark on the seller's own lines; a line longer than the place; the
  words in another language: `docs/QUEUE.md`.

## 3. Interface

Its face is `src/quiet-chat/index.ts`, which the next slice writes,
and the build links the name here to its source.

```ts
const quietChat: PagePart   // its line in shell's list of the page's parts, after screen
```

- `PagePart` is `shell`'s. Nothing else is exported: no module asks
  anything of the quiet chat.
- A unit test calls the part with a life of `lifecycle`'s, after the
  real `screen` is started as [its doc](screen.md#3-interface) has
  it, and gives stand-ins for `read`, for `health` and for `ask`.

## Data and state

One item of [store](store.md#2-behaviour), added to its list, and
to the two kinds in `types`, in slice 2: `quiet-chat.look`,
version 1, open, saved by `page`. Its value is `{ joins: boolean }`,
whether the joins show; its start is `{ joins: false }`; its check
takes a record of that one yes or no. No word of the chat is in it
(D17). In the page it holds the lines that the list shows, the
count, and which state the list is in: all of it gone with the
page.

## Presentation

Every word of the module's own. The first open question asks
whether they are right.

| Where | Reads |
|---|---|
| the switch | `Show joins` |
| the count beside it, while the switch is off | `0 joins hidden`, `1 join hidden`, `214 joins hidden`, `1,214 joins hidden` |
| a message | the name in bold, then the words: **watchfan22** is the bezel original? |
| a notice | its words, as Whatnot's chat has them |
| a join, while the switch is on | `watchfan22 joined` |
| the button, while the list is reading | `Jump to newest`; once lines came: `Jump to newest (1 new)`, `Jump to newest (37 new)` |
| in the list, with the chat found and no line to show | `No messages yet.` |
| above the list, while the chat is off | `The chat is off. Nothing new shows here until the helper finds Whatnot's chat again.` |
| the notice, as a fault, from a save that failed until the next turn of the switch | `Not kept: the helper could not save this choice. It holds until this page is loaded again.` |
| to a screen reader alone: the list | `Chat messages` |

The head is 40 px high, and the list has the rest of the place.
Text is 16 px, light on dark, in the shared look. A notice, a join
and the count are dimmer, and still of readable contrast (D18).

## 4. Acceptance

Proved by unit tests in `src/quiet-chat/`, in jsdom, on the real
`lifecycle` and `screen` with the stand-ins of Interface, and end
to end in `e2e/quiet-chat/`, in Playwright's own Chromium, in a
window 1920 by 950. The end-to-end tests of the chat start `screen`,
`page-chat` and this part from a bundle in a world of its own, as
[screen's](screen.md#4-acceptance) do, on the fake drawn from the
project's own make; there each ask is `unanswered`. Those of lines
2 and 8 go through `shell`'s `loaded`, and look at no line of chat.
The build names each test's file. Slice 2 is built once `store` 2,
`shell` 2, `screen` 3 and `page-chat` 2 have landed: handed the
slice before that, a helper reports it blocked. `shots.spec.ts`
saves a picture of the chat with joins left out, with joins shown,
while reading with the button, and with the chat off.

1. With joins hidden, no "joined" line is shown, and a count says how many were left out. After a `stood` of a message, a join and a notice, the list holds two lines, in order: the message with its name and words, the notice with its words; and the count reads `1 join hidden`. After a `came` of ten joins and a message it holds one line more and reads `11 joins hidden`. With no join it reads `0 joins hidden`, and at 1,214 as Presentation has it. A message whose only word is `joined` shows. End to end, with the standard show moved through its two minutes in steps: the list's lines are the show's messages and notices, each sale's notice among them, in order, each once, word for word; none is a join's; the count is the number of the show's joins. Proved by a test of each.
2. The "Show joins" switch shows them again, and is remembered. After a turn to on, each join that is held stands where it came, reading as Presentation has it; no count shows; a join that comes shows too. After a turn to off none shows, and the count is of every join since the chat began. Each turn is one save of `quiet-chat.look`, with the new value. Started with `{ joins: true }` for an answer, it shows the joins of the first `stood`; until the answer, and with `unanswered`, `failed` or `denied`, none, and no line in the notice. Where a save gives `failed` or `unanswered`, the switch holds, and Presentation's fault shows, word for word, until the next turn. Space turns the switch. End to end, through `loaded`: the switch is as it was left after a reload and after `again`. Proved by a test of each.
3. A new message does not move the chat while the seller has scrolled back to read. End to end, on a show of the test's own with 300 messages: as the page opens, and after each step of the show, the last line is in sight at the list's foot. After one notch of the wheel upward, and then 50 messages of the show, 40 of them at one time, with 12 joins among them: the first line in sight is the same line at the same height, to within a pixel, and the button reads `Jump to newest (50 new)`. A turn of the switch to on and to off, and a line set in `screen`'s notice, leave that line where it is. A press of the button, the End key in the list, and the wheel turned down to the end each bring the newest line to the foot and take the button away; the press leaves the focus on the list. While following, a line set in the notice leaves the newest line at the foot. So does a turn of the switch to on with joins among the lines in sight, and `store`'s answer `{ joins: true }` come after the first `stood`: no button shows. For these two the test's bundle answers each ask itself, so that no line of the notice comes. Proved by a test of each.
4. A message is shown as plain text, whatever it holds (D15). A message whose words are markup with a script shows those characters, and its line holds the same elements as any other message's; so for a name, for a notice's words, and for a join's name while joins show. The list holds no link, no picture and no control. End to end: the standard show's message that would be markup shows as its characters, and nothing of it has run. A name that begins with a sign which turns the writing leaves `joined` to its right. A word of 3,000 characters leaves the list nothing to scroll sideways. Proved by a test of each.
5. It has its place, and is worked by keyboard alone (D18). The head and the list lie inside `screen`'s place `chat`, and fill it. Tab reaches the switch, the list and, while it shows, the button; each shows the ring; Enter and Space press the button; PageUp, Home, End and the arrows move the list. The switch is a switch with its label, and says whether it is on. The accessibility check finds nothing in the place: following, reading, with joins shown, and with the chat off. No text is under 16 px. Where `fill` answers `taken` or `none`, `read` is not called and nothing is asked. `pnpm -s rules` holds the px. Proved by a test of each.
6. It says when the chat is off, and begins anew when it is back. Before the first `stood` the list is empty and without words. After a `stood` with no line, and with joins alone while the switch is off, it reads `No messages yet.`, which goes with the first line that shows. Once `health` tells the chat off: the lines and the count stay, and Presentation's line stands above the list, word for word; it goes when `health` tells otherwise. After a second `stood` the list is what stands then, each line once, the count is that of its joins, and the newest line is at the foot though the list was reading. End to end: after the fake's `remove` of the chat and its `restore`, the list is the chat as the show stands, each line once. Proved by a test of each.
7. It holds no more than it says, and nothing of the chat is saved or sent (D3, D17). End to end, on shows of the test's own: after 1,500 messages while following, the list holds the last 1,000; after 3,000 joins among them, a turn of the switch shows the newest 1,000 joins and no more; while reading, 2,000 messages more take none out, and back at the end the list holds 1,000; past 5,000 while reading the oldest go, and the first line in sight stays where it is; the fake refused no address. By a unit test: all that is asked of `store` is one read, and a save for each turn, with no word of a line in it. Proved by a test of each.
8. It leaves with its life, and leaves nothing. After the life has ended: the place is empty and can be filled anew, the lives that `read` and `health` were given have ended, and lines that the stand-in hands on change nothing. End to end, through `loaded`: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the switch stands once. Proved by a test of each.
9. A busy chat does not slow the screen. Slice 2 measures on Chromium, with 1,000 lines held, and says so under Built: from the call of a `came` to the list laid out at its end is no more than 50 ms for 500 messages, and no more than 5 ms for a single message and for 500 joins left out. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on
2026-12-23, and each can be undone later. What a person reads and
presses is not among them: those are the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| It draws a list of its own from `page-chat`'s lines, and leaves Whatnot's chat as it is. Taken, and kept, as the owner answered on 23 December 2026. | "It only changes what the seller sees" (Purpose): the least risk (LESSONS.md, "Whatnot's rules"). A feature never touches Whatnot's page. | Whatnot's own chat with its joins hidden by a style: a change in Whatnot's page, undone by its next drawing (L1). |
| A join that is left out is held by its name, and the switch shows each where it came. The count is of the joins since the chat began. Taken, and kept, as the owner answered on 23 December 2026. | Line 2 says "again": a seller who turns it on sees who came in, among the messages. The count stays right through a turn. | Counting alone, and showing joins from the turn on. A count of the last minute. |
| The state turns on where a scroll leaves the list, and on nothing else. Taken, and kept, as the owner answered on 23 December 2026. | Tried: the wheel and each key end in a scroll event, a key's in many; lines put in at the end, taken out above or put in between leave those in sight where they are. No timer, and no guess at what the seller looks at. | Reading for as long as the pointer is over the list: a pointer left there holds the chat still. A return by itself: the second open question. |
| While following it puts itself at the end at each change of its size. Taken, and kept, as the owner answered on 23 December 2026. | Tried: a place made 158 px lower left the newest lines that far out of sight. With the screen taken down the list has no size and takes no scroll; lifted again it stood where it had, with no scroll event, and its size was told anew. | At each line alone: a quiet chat would stay short of its end. |
| A `stood` begins anew, the count too. Taken, and kept, as the owner answered on 23 December 2026. | `page-chat` cannot know a line again, and nothing here may guess (D17). What stands is what Whatnot's chat shows: no line twice, and the count is that of the list. | The old lines kept above the new: most of them twice. A count kept through it: joins counted twice, or not at all. |
| It holds 1,000 messages and notices and 1,000 joins, and 5,000 while reading. Taken, and kept, as the owner answered on 23 December 2026; the figure is the third open question. | Tried, with plain elements: a burst of 500 took 10 to 17 ms with 1,000 to 5,000 lines held, one line under 3 ms, and 500 joins left out 1.4 ms. A line in sight is not taken from under the seller's eye, short of a chat left for hours. | A cap that counts joins with the rest: where many come in, a hundred messages would be left. |
| A name and a line's words are text, each a run of its own; no link is made, and a line shows whole. Taken, and kept, as the owner answered on 23 December 2026. | D15. Tried: with a sign that turns the writing in a name, `joined` stood to its right; markup added no element; a word of 3,000 characters wrapped, 1,566 px high. A stranger's address is not one press away in mid-sale (D1). | Addresses made links. A long line cut short, with a way to open it. |
| The list is a log that takes the focus, and the lines stay while the chat is off. Taken, and kept, as the owner answered on 23 December 2026. | Keys then scroll it (D18), and a screen reader says new lines when it next pauses. What was said stays true, and the seller may be reading it (D10). | An empty place while the chat is off. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses. Taken, and kept, as the owner answered on 23 December 2026. | Where a list stands after a scroll is Chromium's alone. `loaded` hands the fake no make (`docs/QUEUE.md`), so the tests of the chat use a bundle, and `loaded` proves the switch, which needs no chat. | Unit tests alone, on measures stood in for. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D15, D17, D18, D10,
  D1, D4. [LESSONS.md](../LESSONS.md#whatnots-rules): why a quiet
  chat is the least risk.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, the notice, `shots.spec.ts`.
- [page-chat.md](page-chat.md): `read`, `stood` and `came`, a
  line's kinds and number, a test's stand-in.
  [page-health.md](page-health.md): `health`.
- [screen.md](screen.md): the place `chat`, `fill` with styles,
  `notice`, the shared look, how a test starts it.
- [store.md](store.md): an item's line, `askRead`, `askSave`.
  [types.md](types.md): the two kinds. [shell.md](shell.md): the
  list of the page's parts, `loaded`.
  [lifecycle.md](lifecycle.md): `listen`, `sized`.
- [fake-whatnot.md](fake-whatnot.md): the standard show, a show of
  a test's own, `remove` and `restore`.
  [fake-from-capture.md](fake-from-capture.md): the make.
- [questions.md](questions.md), which fills the place under this
  one; [try-quiet-chat.md](try-quiet-chat.md), the walkthrough.
- [idea.md](../sources/idea.md): the owner's own words.
- `src/quiet-chat/index.ts`: the face, once slice 2 has written it.

## 7. Open questions

### Is this the right look for the quiet chat, and are these the right words? At the top of the chat's side, one row: a switch "Show joins", off to begin with, and beside it a count such as "214 joins hidden". Under it the chat, newest at the bottom: each message as the viewer's name in bold and then their words, and Whatnot's own notices, as who won a sale, a little dimmer. With the switch on, each join shows where it came, as "watchfan22 joined", and the count is gone. When you scroll back, a button "Jump to newest" shows at the chat's foot and counts what came since: "Jump to newest (37 new)". Before anyone has written: "No messages yet." While the helper cannot find Whatnot's chat: "The chat is off. Nothing new shows here until the helper finds Whatnot's chat again." When the switch could not be saved: "Not kept: the helper could not save this choice. It holds until this page is loaded again." A screen reader calls the list "Chat messages". There is no box to type in yet: to write in the chat you go to Whatnot's own screen, which is one press away.

Decided: Yes, this look, with the shorter words: 214 hidden for the
  count and 37 new for the button. The owner also wants to write in the
  chat from the helper's own screen. That box is not part of this
  module: it comes in phase 3, with the one-tap runs, and stays with
  page-post as this doc has it. Until then the owner writes on Whatnot's
  own screen, by the owner, 23 December 2026.

- Yes, this look and these words (recommended): the count shows
  that the switch is at work, and how many came in, without a line
  for each. The name in bold makes it quick to see who wrote. The
  switch is remembered, so you set it once.
- Yes, but keep a count while the joins show too, as "214 joins":
  how many came in is then always in sight.
- Yes, but shorter: "214 hidden" for the count and "37 new" for the
  button. Less to read, and a little less plain.
- Other words, or another look: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### When you have scrolled back in the chat to read, when should it go back to the newest messages? While you read, new messages come in below, out of sight, and nothing you look at moves.

Decided: By itself, two minutes after I last scrolled, by the owner, 23
  December 2026.

- Only when I go back myself (recommended): by a press of "Jump to
  newest", by the End key, or by scrolling down to the end. Nothing
  you read moves as messages come in, and the button says how many
  came. Only when the helper has lost Whatnot's chat and finds it
  again does the chat start over, at the newest.
- By itself, 30 seconds after I last scrolled: no press with a
  watch in your hand. It may jump while you are still reading.
- By itself, two minutes after I last scrolled: a net for when you
  forget, and seldom in the way.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### How far back should the chat let you scroll? Joins do not count in this, shown or not.

Decided: The last 1,000 messages, as recommended. The owner also wants
  the whole chat of each show kept, to search and play back later: that
  is a module of its own, in phase 3, and not this list, which holds
  what it held, by the owner, 23 December 2026.

- The last 1,000 messages (recommended): far more than you scroll
  back in mid-show, and the screen stays quick however long the
  show is. While you are scrolled back, nothing you look at is
  dropped.
- Everything since you opened the show's page: nothing is ever
  dropped. In a show of many hours with a busy chat the screen may
  grow slow, which the builders would measure first.
- The last 300 messages: the lightest. What was written an hour ago
  in a busy chat may be gone.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of quiet-chat (2026-12-23).** Every section written,
from the owner's words on the shelf, D15, D17 and D18, and the
designs this one stands on. No code landed. What the doc gives as
tried was tried outside the repository, in Chromium 159 with
Playwright 1.63.0, behind a proxy that led nowhere: a throwaway
list of plain elements in the shadow root of a lifted dialog, 726
wide and 556 high, which showed 20 lines of 16 px. Beyond the
figures under Decisions: a notch of the wheel moved the list
100 px, an arrow 40 and PageUp 486, and Tab went from the switch to
the list to the button. Acceptance went from four draft lines to
nine: the four are lines 1 to 4, made observable. `depends` gained
seven modules, and the done-check the end-to-end tests. One line of
`docs/QUEUE.md` was put right, and six went there.
