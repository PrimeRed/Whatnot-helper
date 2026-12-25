---
module: questions
state: built
approved: 2026-12-23
kind: feature
phase: 2
order: 7
depends: [types, lifecycle, shell, page-health, screen, page-chat, fake-whatnot, fake-from-capture]
files: [src/questions/**, e2e/questions/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/questions/ && pnpm -s e2e e2e/questions/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of questions", size: S, state: landed}
  - {id: 2, kind: build, title: "the list, the tick and the count", size: S, state: landed}
---

# questions: viewers' questions, to tick off

## 1. Purpose

Collects the chat lines that ask something into a list of their own, each ticked off when answered, so that a question is not lost in the chat. Telling a question is plain programmed logic, not AI (D4). It answers nothing itself.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills `screen`'s place `questions`, under the chat, with a list
drawn from what `page-chat` tells. It reads nothing of Whatnot's
page itself, changes nothing there, posts nothing, answers nothing
and uses no AI (D4).

**At its start** it asks `screen` for the place. Answered `taken`
or `none`, it does no more: no chat is read. Otherwise it draws the
head and the list, and hears `page-chat`'s `read` and
`page-health`'s `health`.

**Which line asks.** Only a `say` can. A `join` and a `notice`
never do, whatever their words: a notice has nobody who asked. A
`say` asks where its `text` meets either row:

| It | Which is | So |
|---|---|---|
| holds a question mark | a `?` with a letter or a digit somewhere before it, and none straight after it | `is it real??` and `$50?` ask. `??` does not, nor does the `?` inside an address |
| begins as a question does | the first word of the line, or of a part of it after `.`, `!`, `?` or `,`, is an asking word; or it is a helping word, and the word after it a subject word | `how much is shipping`, `love it! does it come with the box` and `hey, is this the automatic` ask. `can't wait`, `will bid 50` and `have a good night` do not |

- Asking words: `who`, `whose`, `what`, `when`, `where`, `why`,
  `which`, `how`, `any`, `anyone`, `anybody`; and `who`, `what`,
  `when`, `where` and `how` with `'s` or `s` after them.
- Helping words: `is`, `are`, `was`, `were`, `do`, `does`, `did`,
  `can`, `could`, `will`, `would`, `should`, `has`, `have`; and
  each with `n't`, as `isn't`, `don't`, `can't` and `won't`.
- Subject words: `i`, `you`, `u`, `we`, `he`, `she`, `it`, `they`,
  `this`, `that`, `these`, `those`, `there`, `the`, `your`, `ur`,
  `my`, `any`, `anyone`, `anybody`, `someone`.
- A word is told whatever its capitals, with the signs at its ends
  gone, and with its apostrophe straight, curly or left out.

The lists are closed, English and this module's. A word with an
apostrophe that is in no list is no other word for it: `we're the
first` does not ask, though `were the` would. The rule is wrong both
ways at times: it misses `shipping combined` and `wait is the
bracelet included`, and lists `what a beauty`. The owner settled it
in the second open question.

**What shows.** The head, with the name, the count of the open
questions and, while a ticked question is held, `Undo`. Under it
the open questions, the oldest on top: for each its tick, the name
of who asked, then the words. Name and words are put in as text
(D15), each a run of its own, as
[quiet-chat](quiet-chat.md#2-behaviour) has it: what would be
markup shows as its own characters, an address is no link, and a
long word breaks at the list's edge. A question shows three lines
of its words at most, and the rest is cut, with a sign at the cut
(Presentation): all of it is in the chat above.

**The chat, as it is told.** A question is held by its name and its
words, open or ticked.

| It hears | It does |
|---|---|
| nothing yet | The list is empty, and says nothing. |
| `came` | Each line that asks is a new open question at the foot, all in one drawing. Asked again by the same name in the same words while it is open, it adds nothing: one row. Asked again once it was ticked, it is open anew, at the foot, and is no ticked one any more: `Undo` does not bring it back a second time. |
| `stood`, the first and each later one | A standing line that asks, with the name and the words of a question held, open or ticked, is that question: nothing is added, and a tick stays a tick. Each other one that asks is a new open question, in the page's order. What was held is told before any of them is added, so a ticked one that goes for want of room does not come back by the same `stood`. A question held that stands no longer stays as it is. |
| from `health`, that the chat is off | The questions stay, and can be ticked. A line above the list says that no new one shows (Presentation), and goes once `health` says otherwise. |

With the chat found and no open question, the list says so
(Presentation). A question that comes is put at the foot and moves
nothing in sight: the list never scrolls by itself (tried), and the
count says that there are more.

**A tick** is a button. Its press, Enter or Space takes its
question off the list at once: those below move up, and the count
is one less. The focus goes to the tick of the question that took
its place, with none below to that of the one above, and with no
question left to `Undo`. Under a pointer the next question's tick
is then where the press was (tried). `Undo` puts the question
ticked last back where it stood among the open ones, with the focus
on its tick; pressed again, the one before; and it shows for as
long as a ticked question is held. Enter held down is one press.
Where what comes takes away what had the focus, as `Undo` once its
last question is asked again, the focus goes to the first tick, and
the list does not scroll for it.

**How much it holds.** 500 questions, open and ticked together. As
one more comes, the ticked one goes that came first, and with none
ticked the open one that did. With the list
scrolled down, what is in sight stays where it is; at its top, with
500 open, the one that goes is in sight, and those below move up. A ticked question that has gone and still
stands at a later `stood` is open again.

**Where it is held.** In the page alone, as what the list shows and
what was ticked. Nothing is asked of `store`, saved or sent (D3,
D17), so all of it goes with the page: at the next show, and after
a reload, the list starts with what Whatnot's chat then shows, each
question open, as the owner settled in the third open question.
While Whatnot's own screen shows, the list goes on out of sight
([screen](screen.md#2-behaviour)): a question that comes then is in
it at the switch back, and a tick stays a tick.

**When its life ends** the place is empty, and nothing of the
module's is set or held.

**What it leaves to others.**

- Finding the chat, and a line's kind: `page-chat`. The chat
  itself: `quiet-chat`, where a ticked question's line stays.
  Answering: the seller, aloud or on Whatnot's own screen until
  `page-post` is built.
- Where the place lies and its size, the shared look: `screen`. A
  key for the oldest question's tick: `shortcuts`.
- Whose line it is: `page-chat` gives no mark, so a question that
  the seller typed shows like any other. Bringing a question's line
  into sight in the chat; a seller whose chat is not in English; a
  press meant once that ticks two: `docs/QUEUE.md`. The rule on a
  real chat: [the owner's try](try-quiet-chat.md#2-behaviour).

## 3. Interface

Its face is [src/questions/index.ts](../../src/questions/index.ts).

```ts
const questions: PagePart   // its line in shell's list of the page's parts, after screen

// e2e/questions/hands.ts: for any module's end-to-end test.
function openQuestions(page: Page): Locator   // the rows of the open questions, from the top
function tickOf(row: Locator): Locator        // that row's tick
```

- `PagePart` is `shell`'s; `Page` and `Locator` are Playwright's.
  The face exports nothing else: no module asks anything of the
  questions.
- The hands hold this module's words for other modules' tests. A
  row's text holds the name and the words.
- A unit test calls the part with a life of `lifecycle`'s, after
  the real `screen` is started as
  [its doc](screen.md#3-interface) has it, and gives stand-ins for
  `read`, for `health` and for `ask`.

## Data and state

No item of `store`, and nothing in the browser's storage. In the
page it holds, for each of 500 questions at most: the name, the
words, whether it is open, and its order of coming. All of it is
gone with the page (D17).

## Presentation

Every word of the module's own, as the owner settled them in the
first open question.

| Where | Reads |
|---|---|
| the head | `Questions` |
| the count beside it | `0 open`, `1 open`, `14 open` |
| a question | the name in bold, then the words: **watchfan22** is the bezel original? |
| a question longer than three lines | its first three lines, the third ending in `…` |
| the tick, at each question's left | `✓`; to a screen reader `Answered`, with the question as what it is about |
| the button at the head's right, while a ticked question is held | `Undo` |
| in the list, with the chat found and no open question | `No open questions.` |
| above the list, while the chat is off | `The chat is off. No new question shows here until the helper finds Whatnot's chat again.` |
| to a screen reader alone: the list | `Open questions` |

The head is 40 px high, and the list has the rest of the place. A
tick is 40 px square, and a question of one line 40 px high: in a
place 726 by 298, six show whole (tried), and the list scrolls for
the rest. Text is 16 px, light on dark, in the shared look; the
count is dimmer, and still of readable contrast (D18). The count is
said to a screen reader when it next pauses. The list is a list to
it, and no `log`: the helper's screen has one log, the chat's.

## 4. Acceptance

Proved by unit tests in `src/questions/`, in jsdom, on the real
`lifecycle` and `screen` with the stand-ins of Interface, and end
to end in `e2e/questions/`, in Playwright's own Chromium, in a
window 1920 by 950. The end-to-end tests of the list start
`screen`, `page-chat` and this part from a bundle in a world of its
own, as [screen's](screen.md#4-acceptance) do, on the fake drawn
from the project's own make. That of line 8 goes through `shell`'s
`loaded`, in `leaves.spec.ts`, and looks at no line of chat. This
module's own end-to-end tests find the rows and the ticks by the
hands.
`shots.spec.ts` saves a picture of the list with questions, with
none, with a question cut at three lines, and with the chat off.

1. A chat line that asks something appears in the list, with who asked. After a `stood` of a message that asks, one that does not, a join and a notice that holds a question mark, the list holds one row: the asker's name and the words. After a `came` of three that ask it holds four, in order. Each example of Behaviour's table asks or does not as it says there; so does a word of each list, with capitals, with a curly apostrophe and with none; and a helping word with no subject word after it does not. End to end, with the standard show moved through its two minutes in steps: the rows, as `openQuestions` gives them, are the show's messages whose `asks` is set, in order, each once, with name and words to the letter, and no other. Proved by `src/questions/asks.test.ts`, `src/questions/comes.test.ts` and `e2e/questions/list.spec.ts`.
2. A tick takes it off the open list, and a count shows how many are open. With three open the count reads `3 open`. After a press of the second one's tick the list holds the first and the third, the count reads `2 open`, and the focus is on the third's tick; after the third's, on the first's; after the last, on `Undo`, and the count reads `0 open`. Enter and Space tick, and Enter held down ticks one. `Undo` does not show before the first tick. Its press puts the question ticked last back where it stood, with the focus on its tick, and each further press the one before, until `Undo` is gone. End to end: after a press at the middle of the first row's tick, as `tickOf` gives it, the tick at that point is the next question's. Proved by `src/questions/ticks.test.ts`, `e2e/questions/list.spec.ts` and `e2e/questions/keys.spec.ts`.
3. The list is empty again at the next show, and no question is kept after it (D17). Through questions that come, ticks and `Undo`, the stand-in for `ask` hears nothing from this module. With a new life, the list is empty and `Undo` does not show, whatever the last one held. End to end, with a question ticked: after a reload the list is the questions of the chat as the show stands, each open, each once, and the fake refused no address. Proved by `src/questions/leaves.test.ts` and `e2e/questions/list.spec.ts`.
4. A question is shown as plain text, whatever it holds (D15). A question whose name and words are markup with a script shows those characters, and its row holds the same elements as any other. The list holds no link and no picture, and no control but the ticks. End to end: nothing of such a question has run; a name that begins with a sign which turns the writing leaves the tick at its left and the words at its right; a word of 3,000 characters leaves the list nothing to scroll sideways; and a question of 1,000 characters is no higher than one of three lines; that it ends in `…` is seen in the picture. Proved by `src/questions/plain-text.test.ts`, `e2e/questions/plain-text.spec.ts` and `e2e/questions/shots.spec.ts`.
5. It has its place, and is worked by keyboard alone (D18). The head and the list lie inside `screen`'s place `questions`, and fill it. Tab reaches `Undo`, while it shows, and then each tick from the top; each shows the ring; a tick that takes the focus is in sight. The tick is a button named as Presentation has it. The place holds a list, and no `log`. The accessibility check finds nothing in the place: with questions, with none, and with the chat off. No text is under 16 px. Where `fill` answers `taken` or `none`, `read` is not called. `pnpm -s rules` holds the px. Proved by `src/questions/plain-text.test.ts`, `src/questions/leaves.test.ts` and `e2e/questions/keys.spec.ts`.
6. A question that was ticked does not come back, and the list says when the chat is off. Before the first `stood` the list is empty and without words. After a `stood` with no line that asks it reads `No open questions.`, which goes with the first question. With one question open and one ticked, a second `stood` of those two lines and a third that asks leaves the ticked one ticked and the open one a single row, and adds the third. A `came` of the open one's name and words adds nothing; of the ticked one's, a row at the foot, after which `Undo` does not show. Once `health` tells the chat off, the rows and the count stay, a tick still ticks, and Presentation's line stands above the list, word for word; it goes when `health` tells otherwise. End to end: after a tick, and the fake's `remove` of the chat and its `restore`, the list is as it was, the ticked question not in it; and after a tick, a press of `screen`'s switch, a step of the show that brings a question, and a press of the switch again, the list holds that question at its foot, and not the ticked one. Proved by `src/questions/comes.test.ts` and `e2e/questions/list.spec.ts`.
7. It holds no more than it says. After 500 questions with 20 of them ticked, one more takes the oldest ticked one out: `Undo` then brings back 19. With none ticked, one more takes the oldest open one out, and the count stays `500 open`. Proved by `src/questions/holds.test.ts`.
8. It leaves with its life, and leaves nothing. After the life has ended: the place is empty and can be filled anew, the lives that `read` and `health` were given have ended, and lines that the stand-in hands on change nothing. End to end, through `loaded`: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the head stands once. Proved by `src/questions/leaves.test.ts` and `e2e/questions/leaves.spec.ts`.
9. A busy chat does not slow the screen. On Chromium, with 440 questions held, from the call of a `came` of 500 lines to the list laid out is no more than 20 ms with 60 questions among them, and no more than 5 ms with none. Measured on Chromium 159 on 2026-12-25, eight pages of each, with a stand-in for `page-chat`: 5.2 ms at most with 60, and 2.4 ms with none. By hand.

## 5. Decisions

Each can be undone later. "Kept" was taken by a helper at the design
on 2026-12-23 or at a look since; "for review" by the one that built
it, on 2026-12-25. What a person reads and presses is not among them,
but for Enter held down: the rest are the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| A question is told by fixed rules of this module's own, from a message's words alone. Taken, and kept, as the owner answered on 23 December 2026; which rule is the second open question. | D4: plain logic, the same answer each time, and nothing of a stranger's goes to an AI (D15). Tried: 500 lines were told in 1.4 ms. | A mark set by `page-chat`: one reader would then decide for every feature. A list of the seller's own words, as "shipping": `settings`' to offer, later. |
| Everything is held in the page alone: no item of `store`, and `depends` loses it. Taken, and kept, as the owner answered on 23 December 2026. | D17 has chat never saved, and `store` holds nothing that a stranger wrote ([store.md](store.md#2-behaviour)). Line 3 then holds by itself. | The area that Chrome holds in memory alone, for ticks that outlive a reload: names and words kept outside the page, and a slice of `store`. The third open question. |
| At a `stood`, a line with the name and the words of a question held is that question. Taken, and kept, as the owner answered on 23 December 2026. | `page-chat` cannot know a line again, and a ticked question must not come back. The price is small: the same words asked again while the chat was lost stay ticked. | Beginning anew, as the quiet chat does: every tick lost. Taking nothing from a later `stood`: a question asked while the chat was lost is never listed. |
| One row for one name and the same words while it is open. Taken, and kept, as the owner answered on 23 December 2026. | A viewer who is not answered asks again, and three rows of it are one question. Asked again after its tick, it is a new one. | A row for each line: the list fills with one viewer. |
| The oldest is on top, a new one comes at the foot, and the list never scrolls by itself. A tick moves those below up, and the focus to the next. Taken, and kept, as the owner answered on 23 December 2026. | The one that waited longest is next (D1). Nothing moves under the eye but by the seller's own press, so there are no two states as the chat has. Tried: after a tick the next one's tick was under the pointer, and Space ticked on down the list. | Following the newest, as the chat: the oldest sinks out of sight. A gap left where the ticked one was: holes. |
| `Undo` brings ticked questions back, the last first. Taken, and kept, as the owner answered on 23 December 2026. | A slip in mid-sale must not lose a question, which is what the list is for. The ticked ones are held for a `stood` in any case. | A switch that shows the ticked ones, each to be opened again: a second list in a small place. Nothing: the question is in the chat alone. |
| It holds 500 questions, and the ticked ones go first. Taken, and kept, as the owner answered on 23 December 2026. | Tried: 440 were drawn in 24 ms, 60 more in 4.5 ms, and a `stood` of 505 lines with 500 held took 1.3 ms. Nobody reads 500 open questions, and no show ticks that many. | No cap: a chat left for a day. A cap for each kind. |
| A question shows three lines at most, and no link. Taken, and kept, as the owner answered on 23 December 2026. | The place shows six rows, and one long line would take them all: tried, 3,000 characters stood 88 px high. The whole line is in the chat, where it shows whole. D15. | The whole line: the quiet chat's way, with room for it. One line: too little to answer from. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses. Taken, and kept, as the owner answered on 23 December 2026. | Where the focus and the next tick stand, and what three lines cut, is Chromium's. That it reads the real chat is proved in the feature's own tests ([page-chat.md](page-chat.md#3-interface)). | Unit tests alone, on the tests' own lines. |
| `e2e/questions/hands.ts` gives any module's test the open rows, and a row's tick. Taken, and kept, as the owner answered on 23 December 2026. | [try-quiet-chat](try-quiet-chat.md#5-decisions) ticks a question: a word of this module's held in its test would keep a slice here from landing. This module's tests use the hands, so one that finds nothing fails here first. | Finding them by role and name: the words in two places. |
| Enter held down ticks one question. Taken, for review. | The focus goes to the next tick, and a held key presses again some thirty times a second: a list would be gone in a moment, to be put back one press at a time. Space held down presses once in any case. | Leaving it, as any button has it. |
| With the list scrolled down, Chrome holds what is in sight where it is as a question goes from above, and the module does nothing for it. Taken, for review. | Proved with 500 held and the list scrolled down: nothing in sight moved as five came and five went, and a tick then still had the next under the press. | The module's own hold, as the quiet chat has: it needs that to tell its own scroll from the seller's, and here no scroll has a meaning. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D4, D15, D17, D18,
  D1, D3.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, how it treats text, `shots.spec.ts`.
- [page-chat.md](page-chat.md): `read`, `stood` and `came`, a
  line's kinds, why a line is not known again, a test's stand-in.
  [page-health.md](page-health.md): `health`.
- [screen.md](screen.md): the place `questions`, `fill` with
  styles, the shared look, how a test starts it, what a switch
  leaves in a place, `theSwitch`.
- [quiet-chat.md](quiet-chat.md): the pattern of a filler's doc,
  and how a stranger's name and words are put in.
- [shell.md](shell.md): the list of the page's parts, `loaded`.
  [lifecycle.md](lifecycle.md): a life, `listen`.
  [types.md](types.md): an event's shape.
- [fake-whatnot.md](fake-whatnot.md): the standard show, its three
  messages that ask and their `asks`, a show of a test's own,
  `remove` and `restore`.
  [fake-from-capture.md](fake-from-capture.md): the make.
- [store.md](store.md): why nothing of the chat is an item.
  [try-quiet-chat.md](try-quiet-chat.md): the walkthrough that the
  hands are for, and the owner's try.
- [idea.md](../sources/idea.md): "i keep having to scroll back to
  find stuff". The shelf holds no more for this module.
- `src/questions/asks.ts`: the rule. `src/questions/held.ts`: what is
  held, and what goes. `src/questions/words.ts`: every word of the
  module's own.

## 7. Open questions

### Is this the right look for the questions, and are these the right words? Under the chat, one row on top: the name "Questions", a count such as "3 open", and at its right a button "Undo", which shows only once you have ticked a question. Under it the open questions, the oldest on top: at the left of each a square button with a check mark, then the viewer's name in bold and their words. A press of the check mark takes the question off the list: the ones below move up, and the count is one less. "Undo" puts the one you ticked last back where it stood, and pressed again, the one before. A new question comes at the foot, and the list never moves by itself. Six questions show at a time on a 1920 by 1080 monitor, and the list scrolls for the rest. A long question shows its first three lines, ending in "…", and the whole of it is in the chat above. A viewer who asks the same thing again in the same words, while it is still open, shows once. When none is open: "No open questions." While the helper cannot find Whatnot's chat: "The chat is off. No new question shows here until the helper finds Whatnot's chat again." A screen reader calls the list "Open questions" and the check mark "Answered".

Decided: Yes, this look and these words, by the owner, 23 December 2026.

- Yes, this look and these words (recommended): the question that
  has waited longest is on top, next to be answered. One press
  takes it off, the next one comes under your pointer, and "Undo"
  mends a slip.
- Yes, but the newest question on top: what was just asked is
  always in sight. An old one may sink out of sight unanswered.
- Yes, but without "Undo": less in the row on top. A question
  ticked by mistake is then found in the chat alone.
- Other words, or another look: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### What should count as a question? The helper tells one by fixed rules, with no AI. A question mark is the sure sign, and in a fast chat many questions are typed without one.

Decided: A question mark, or a beginning as a question has it, by the
  owner, 23 December 2026.

- A question mark, or a beginning as a question has it
  (recommended): this also lists "how much is shipping", "what size
  is the case", "does it come with the box" and "can you show the
  back". At times a line that is no question shows, as "what a
  beauty", and one press takes it off. A question with neither
  sign, as "shipping combined", is not listed. On 60 lines that the
  builders made up, 32 of them questions, this found 26, and listed
  3 that were none.
- A question mark alone: nothing shows that is no question. A
  question typed without the mark is not listed, and stays in the
  chat alone. On the same lines this found 7 of the 32.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### After you reload the page in the middle of a show, should the questions you had ticked stay ticked? As designed the helper keeps no word of the chat anywhere but in the open page. So after a reload the list starts over: every question that Whatnot's chat still shows is open again, also those you had ticked.

Decided: No, start over after a reload, by the owner, 23 December 2026.

- No, start over after a reload (recommended): nothing of the chat
  is ever kept outside the page, as you settled for the whole
  helper. A reload in mid-show is rare, and ticking again is one
  press each.
- Yes, remember the ticks until Chrome is closed: a ticked question
  stays ticked after a reload. For that the helper keeps the name
  and the words of each ticked question in Chrome's memory, never
  on the disk, and they are gone when Chrome closes. It changes
  what was settled about chat, and needs more building first.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-25, in one build slice after the design of
2026-12-23 and a look the same day. What they settled is in the
sections above.
