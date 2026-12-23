---
module: chat-box
state: approved
approved: 2026-12-23
kind: feature
phase: 3
order: 10
depends: [types, lifecycle, shell, screen, page-post, fake-whatnot, fake-from-capture]
files: [src/chat-box/**, e2e/chat-box/**]
sources: [docs/sources/chat-box-note.md]
connectors: []
done_check: "pnpm -s unit src/chat-box/ && pnpm -s e2e e2e/chat-box/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of chat-box", size: S, state: landed}
  - {id: 2, kind: build, title: "the box, sending, and what it says when a line did not go", size: S, state: todo}
---

# chat-box: the seller's own words into the chat

## 1. Purpose

"are you saying I can't put messages in from this interface? I would like to". A box by the quiet chat where the seller types a line and sends it to Whatnot's chat with Enter, through `page-post`. Each line is the seller's own, sent by their own press, so it needs no warning switch (D21). It writes nothing by itself.

## 2. Behaviour

A feature in the page's script, which `shell` starts after `screen`.
It fills a place of its own, `write`, right under the chat, with a box
of one line and a button. It never touches Whatnot's page itself: that
is `page-post`'s. It writes no word of a line and uses no AI (D4).
"Tried" in this doc means on Chromium 159, on a page made for it,
before the module was written (Built).

**At its start** it asks `screen` for the place. Answered `taken` or
`none`, it does no more. Otherwise it draws the box, and makes one
`poster` of `page-post`'s with the life that `shell` gave it. It takes
no focus by itself.

**A press** is Enter in the box, or the button.

- Enter counts as the key goes down. With Ctrl, Alt, Shift or the
  Windows key it does nothing. So too while the seller's keyboard is
  putting a word together, as for Japanese: that Enter ends the word,
  and the browser marks it (tried).
- A held Enter is one press, in the box and on the button: a repeat in
  the box is marked as one (tried), and the button keeps a repeated
  `keydown` from its default ([run-sheet](run-sheet.md#2-behaviour)).
- The event and the words as they stand are handed to `sent` in the
  press's own handler, and the line it gives to `post` in the same turn.
  Only in the first second after a line was posted does it wait, until
  that second is over: the guard keeps the lane taken for a second after
  its last press, and would refuse a short next line as `busy`. The box
  is `sending` meanwhile, and "Stop everything" ends that line too.
- A press of the button puts the focus in the box, so the next line can
  be typed at once. Nothing else here moves the focus.

**The box is in one of three states.**

| It is | From | The box | A press |
|---|---|---|---|
| ready | the start; a line that was posted | takes typing | with words sends them; with none does nothing, and says nothing |
| sending | a press that gave a line | keeps the words, takes no typing and keeps the focus (tried). The button is off | does nothing |
| told no | `sent` or `post` gave a reason | keeps the words, takes typing, and the reason stands above it | sends what then stands in it, as a new line |

- **Posted** empties the box, and nothing else does but the seller. The
  line is then in Whatnot's chat, since `post` says so only once it was
  seen there.
- `sending` always ends: after 18 seconds at most, that second and the
  17 of [the guard's](action-guard.md#2-behaviour) own times.
- After `notConfirmed` a press does nothing for the first second. An
  Enter pressed out of impatience as the ten seconds ran out would else
  send the line again, before the warning was read (L3).
- Nothing is ever sent again without a new press.

**The reason** is one sentence or two above the box, in the words of
Presentation. It goes at the next press that has words to send, and
once the box holds nothing but white space. `notPressed` and `empty`
have none: nothing was asked for. The one for `long` counts down as the
seller shortens the line, and goes once it fits. It counts as
`page-post` does: white space at the ends gone, each run of it inside
one space, and the length as the page's own limit takes it, by which
some emoji are two or more.

The reason makes the place higher upwards: the chat gives way, and the
box, the button and the questions stay where they are (tried).

While Whatnot's own screen shows, the box is out of sight, and a line
sent right before the switch may still fail. A reason that comes then
puts a fault in `screen`'s notice too, in words for that screen
(Presentation). It goes at the switch back, where the reason itself is
in sight. A reason that the seller had in sight before the switch puts
nothing there.

**The keys.** While the cursor is in the box, a key that types or moves
the cursor does that alone. The two keys that type nothing work there
as everywhere, and leave the words as they are: the switch's, as the
owner settled ([screen](screen.md#7-open-questions)), and that of "Stop
everything" ([stop-all](stop-all.md#2-behaviour)).

**What it keeps.** What stands in the box is held in the page alone. It
stays through the switch to Whatnot's own screen and back. After a
reload, or once Whatnot's page has moved on, it is gone. It goes to
nobody but `page-post`, and that on a press (D3).

**When its life ends** the place is empty, its line in the notice is
gone, and nothing of the module's is set. What was on its way is
`page-post`'s to end, and is not told.

**What it leaves to others.**

- Which words are no line, putting one into Whatnot's chat, seeing it
  land: `page-post`. That a press is real, one line at a time, the gap
  between two: `action-guard`.
- Saying that posting is off before anyone presses: `page-health`'s
  line, in `screen`'s notice. The box still takes words then, and a
  press says why they did not go.
- Showing the line in the helper's chat: `quiet-chat`, as any other. A
  chat that is scrolled back stays so (`docs/QUEUE.md`).
- A key that puts the cursor in the box: `shortcuts`. Ready-made lines:
  `approved-words`. Emoji, but by the computer's own picker; naming a
  viewer; a picture: nobody has asked.

## 3. Interface

Its face is `src/chat-box/index.ts`, which slice 2 writes, and the
build links the names here to their source.

```ts
const chatBox: PagePart   // its line in shell's list of the page's parts, after screen

// e2e/chat-box/hands.ts: for any module's end-to-end test.
function chatField(page: Page): Locator   // the box that the seller types in
```

- `PagePart` is `shell`'s; `Page` and `Locator` are Playwright's. No
  module asks anything of the box. The hand holds this module's words
  for other modules' tests, as `try-run-next`.
- It depends on faces alone: `sent`, `poster` and `NotPosted` of
  `page-post`; `fill`, `notice` and `shows` of `screen`; `listen` and
  `after` of `lifecycle`.
- It grows by one entry in a list, the words for each reason: a reason
  that `page-post` gains does not pass the type check until it has some.
- A unit test calls the part with a life of `lifecycle`'s, after the
  real `screen` is started as [its doc](screen.md#3-interface) has it.
  It uses the real `sent`, with the stand-in for a real press of
  [action-guard's doc](action-guard.md#3-interface), and a stand-in for
  `poster` that answers what the test says, when it says.

**What it asks of `screen`:** the place `write` on its closed list, in
the chat's side. It stands on top of `questions`, which keeps its lower
third, and is as high as what it holds; `chat` has the rest above it.
With nobody in it the side is as before. By `screen`'s own rule slice 2
adds it, with the row in that doc's table.

## Data and state

No item of `store`, and nothing in the browser's storage. In the page it
holds the words in the box, the state, and the reason that stands.

## Presentation

Every word of the module's own. The first open question asks whether
they are right.

| Where | Reads |
|---|---|
| in the box while it is empty, and to a screen reader always | `Write in the chat` |
| the button | `Send`; while a line is on its way `Sending` |

The reasons:

| Reason | Reads |
|---|---|
| `command` | `Not sent: a line that begins with / is a command to Whatnot. Type it on Whatnot's own screen.` |
| `off` | `Not sent: the helper cannot find Whatnot's chat box. Write it on Whatnot's own screen.` |
| `unread` | `Not sent: the helper cannot read Whatnot's chat, so it could not see your line arrive. Write it on Whatnot's own screen.` |
| `filled` | `Not sent: there are other words in the chat box on Whatnot's own screen. Send or clear them there, then press Enter here again.` |
| `long` | `Not sent: 12 characters too long for Whatnot. Shorten it, then press Enter again.` With one: `1 character too long` |
| `busy` | `Not sent: the helper was still busy with another line. Press Enter again.` |
| `stopped` | `Not sent: you pressed "Stop everything". Press Enter again to send it.` |
| `stuck`, `slow`, `broke`, `spent`, `gone`, `unknown` | `Not sent: it did not work this time. Press Enter again, or write it on Whatnot's own screen.` |
| `notConfirmed` | `This may have been sent, but the helper did not see it in the chat. Look there before you press Enter again.` |

The notice, on Whatnot's own screen alone:

| Reason that came there | Reads |
|---|---|
| `notConfirmed` | `Your chat line may have been sent, but the helper did not see it in the chat. Look there before you send it again.` |
| any other | `Your chat line was not sent. It is still in the box on the helper's screen, with the reason.` |

The box and the button are 40 px high, with 8 px above and below: 56 in
all. The button is 96 wide and the box has the rest, 557 in a normal
window on a 1920 by 1080 monitor and 179 in the smallest, where the
side is 315. A reason stands above in lines 24 high, with 8 px under
it: two lines at most in the first, four in the last (tried). Text is 16
px, light on dark, in the shared look; a reason stands on the same red
as a fault in the notice, and is said to a screen reader at once. While
sending, the box and the button are dimmed, still of readable contrast
(D18). A line longer than the box scrolls sideways within it.

## 4. Acceptance

Proved by unit tests in `src/chat-box/`, in jsdom under the fake clock,
with the stand-ins of Interface, and end to end in `e2e/chat-box/`, on
the built helper through `shell`'s `loaded`, on the fake drawn from the
project's own make, in a window 1920 by 950 where a line names no other.
The build names each test's file. Slice 2 is built once `screen` 3 and
`page-post` 2 have landed: handed the slice before that, a helper
reports it blocked. It writes the hand, and this module's own end-to-end
tests find the box by it. `shots.spec.ts` saves a picture of the box
empty, with words, while sending, and with the shortest and the longest
reason, in that window and in one 900 by 480.

1. A line typed and sent with Enter shows in Whatnot's chat, once. With words in the box, one real Enter calls `post` once, within the key's own event, with a line of those words; so does a click on the button, and Enter and Space on it. End to end: typed by keys and sent with Enter, the fake's `posts` holds that one line, it stands once in the fake's chat, the box is empty and has the focus, and a second line typed straight on and sent within the second lands too, after the first. With a stand-in for `poster`: a press half a second after "posted" calls `post` half a second later, once, and not before; the box is `sending` in between; and a press a second after "posted" calls it within the key's event. So with a click on the button. A line of markup arrives to the letter. Proved by a test of each.
2. The words stay in the box until the line is seen in the chat. When it could not be sent, the box says so and keeps them. From the press to the answer the box holds the words, takes no typing and keeps the focus, and the button is off and reads `Sending`. At "posted" the box is empty and takes typing. At each reason the words are there to the letter and can be changed. End to end: with the fake holding the line back the words stand, and once it lets go the box is empty; with the fake's `ignore('box')` the reason for `stuck` shows, the words stand, and `posts` is empty. Proved by a test of each.
3. Nothing is sent without a press, and nothing is sent twice. `post` is not called by typing, by a paste, by leaving the box, by an Enter that a script made, by a script's `click()`, by Enter with Ctrl, Alt, Shift or the Windows key, by an Enter that ends a word being put together, or by a press on an empty box or one of white space. It is called once by an Enter held for ten repeats, in the box and on the button, and by five presses while the line is on its way. After each reason it is not called again in an hour of the clock. After `notConfirmed` a press within the first second calls nothing, and one after it calls `post` with a new line. End to end: a script's Enter and a script's `click()` leave `posts` empty, and Enter held for ten repeats leaves one line. Proved by a test of each.
4. The helper's keys do nothing while the seller types, but for the two that type nothing. End to end, with the cursor in the box: the letters, the digits, Space, Home, End and the arrows type or move the cursor, and neither the video, the chat's scroll nor any switch of the helper's changes. F2 goes to Whatnot's own screen and back, and the words are as they were. That the key of "Stop everything" works from a box and types nothing is proved in `stop-all`. Proved by a test of each.
5. It says why a line did not go, in the owner's words. For each reason of `sent` and `post`, with a stand-in that gives it: the words of Presentation, to the letter, one reason at a time; for `notPressed` and `empty`, none. A reason goes at the next press with words, and when the box is emptied; not at a press on an empty box, and but for `long` not at a change of the words. With `long` and a most of 20, 32 characters read `12 characters`, 21 read `1 character`, 20 read nothing; white space at the ends and a second space inside do not count. With each reason that comes while Whatnot's own screen shows, the notice holds its words for that screen, to the letter, as a fault, once; at the switch back they are gone, and the reason stands above the box. With one that came before the switch the notice holds none. Proved by a test of each.
6. It has its place, moves nothing, and is worked by keyboard alone (D18). In windows 1920 by 950, 1280 by 590 and 900 by 480: the box and the button lie whole inside `screen`'s place `write`, under the chat and above the questions, with nothing to scroll sideways, and with each reason they, and the place `questions`, are where they were, within a pixel, and the reason is whole in sight. Tab reaches the box, then the button, each with the ring. The accessibility check finds nothing in the place in each of the pictures' states. At the start the focus is not taken. Where `fill` answers `taken` or `none`, no `poster` is made. `pnpm -s rules` holds the px. Proved by a test of each.
7. What was typed goes nowhere but into the chat. Through typing, a press, each reason and a switch of the screens, this module asks nothing of `store`. After a reload the box is empty. End to end, the fake refused no address. Proved by a test of each.
8. It leaves with its life, and leaves nothing. After the life has ended, while a line is on its way too: the place is empty and can be filled anew, no line of its own stands in the notice, no timer is set, and an answer that comes then changes nothing and throws nothing. End to end: after the fake's move to the other screen no element of the module's is in the page, and back on the live screen the box stands once, and empty. Proved by a test of each.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. The look, the words and what the box does while
a line is on its way are not among them: those are the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| The box is a place of its own, `write`, between the chat and the questions. Taken, for review. | "By the quiet chat" (Purpose). `quiet-chat` fills its place whole, and a place has one filler. At the chat's foot is where chats have it. | Inside the chat's place: two modules in one. At the side's very foot, under the questions: away from the chat it belongs to. |
| Why a line did not go stands above the box. The notice speaks of it only where it failed while Whatnot's own screen shows. Taken, for review. | Line 2: the box says so. The seller's eyes are there, the words are there, and the notice makes the video smaller for as long. On Whatnot's own screen the box is out of sight, and a failure must reach the seller. | The notice alone, as `run-sheet` does: far from the words it speaks of. Both at all times: twice the same. The box's own words in the notice: "press Enter again" beside Whatnot's box would mislead. |
| A next line sent within a second of the last one's landing is held until that second is over. Taken, for review. | The guard's lane is taken that long, and "Not sent: busy" for a quick "yes" after "thanks" would be a fault of the helper's own (D1). Nothing is sent twice by it: the box was emptied, so these are new words, of a new press. | The box `sending` until the second is over: it would hold a line that has landed. Letting it be refused: a second Enter for nothing. |
| The place grows upwards, so nothing under the hand moves. Taken, for review. | Tried: with every reason the box, the button and the questions stood still, in sides 693, 474 and 315 wide. `quiet-chat` keeps its newest line, or the one being read, through a change of its size. | Room kept for a reason at all times: up to four lines of the chat's room lost for nothing. |
| After `notConfirmed` a press does nothing for a second. Taken, for review. | L3 and line 3. The answer comes ten seconds after the press, just when an impatient seller presses again. | A second press asked for each time, as "Send anyway": one more thing to press. Emptying the box: the words lost if they did not go. |
| The box takes no part in whether posting is off. Taken, for review. | `page-health`'s line says it already, and `post` looks again at each press. The words typed are not lost. | The box off with it: a seller in mid-word loses the cursor when Whatnot redraws its page. |
| It is a box of one line. Taken, for review. | A chat line is one line: `page-post` folds a new line into a space, and Enter sends. Chrome puts pasted lines into it with spaces between (tried). | A box that grows with the words: more of a long line in sight, and the chat jumps while typing. |
| Words not sent are not kept over a reload. Taken, for review. | They would have to be stored, and an old line that stands in the box at the next show may go out by a slip. | An item of `store`. |
| Proved by unit tests and end to end; the done-check runs both; `depends` gains what it uses. Taken, for review. | That the box stands still, that a real key is a press and that the focus stays are Chromium's to show. | Unit tests alone, as the draft had it. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D21 for what the module
  is for; D1, D3, D10, D16, D18.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L3.
- [ARCHITECTURE.md](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a feature may use, how a failure is reported, `shots.spec.ts`.
- [page-post.md](page-post.md): `sent`, `poster`, every reason and when
  it is given, how white space is folded. Its open questions decide
  whether it can be built.
- [action-guard.md](action-guard.md): what a real press is, the times,
  how a unit test makes one.
- [screen.md](screen.md): the layout, the list of places, `fill`,
  `notice`, `shows`, the shared look, how a test starts it, its hands.
- [run-sheet.md](run-sheet.md): the pattern of a feature that acts and
  words each reason; the held Enter. [quiet-chat.md](quiet-chat.md):
  what the chat above does as its place changes its size.
  [stop-all.md](stop-all.md): its key.
- [shell.md](shell.md): the list of the page's parts, `loaded`.
  [lifecycle.md](lifecycle.md): `listen`, `after`.
- [fake-whatnot.md](fake-whatnot.md): "Posting a line", `posts`,
  `posting`, `ignore`. [fake-from-capture.md](fake-from-capture.md): the
  make.
- [try-run-next.md](try-run-next.md): the walkthrough that the hand is
  for. [shortcuts.md](shortcuts.md): a later user.
- [sources/chat-box-note.md](../sources/chat-box-note.md): the owner's
  wish.

## 7. Open questions

### Is this the right box for writing in the chat, and are these the right words? It sits right under the chat, above the questions: one line to type in, with "Write in the chat" in it while it is empty, and beside it a button "Send", which reads "Sending" while your line is on its way. Enter sends too. When your line shows in Whatnot's chat, the box empties and you can type the next one. When it did not go, your words stay in the box, and a red line above it says why. For a line such as /raid: "Not sent: a line that begins with / is a command to Whatnot. Type it on Whatnot's own screen." When something is missing on Whatnot's page: "Not sent: the helper cannot find Whatnot's chat box. Write it on Whatnot's own screen." Or: "Not sent: the helper cannot read Whatnot's chat, so it could not see your line arrive. Write it on Whatnot's own screen." When you left words in Whatnot's own box: "Not sent: there are other words in the chat box on Whatnot's own screen. Send or clear them there, then press Enter here again." When it is too long, with a number that falls as you shorten it: "Not sent: 12 characters too long for Whatnot. Shorten it, then press Enter again." When another line is still on its way: "Not sent: the helper was still busy with another line. Press Enter again." After "Stop everything": "Not sent: you pressed "Stop everything". Press Enter again to send it." For any other hitch: "Not sent: it did not work this time. Press Enter again, or write it on Whatnot's own screen." And when the helper cannot tell: "This may have been sent, but the helper did not see it in the chat. Look there before you press Enter again." If you have gone to Whatnot's own screen before a line failed, a message there says: "Your chat line was not sent. It is still in the box on the helper's screen, with the reason." Or: "Your chat line may have been sent, but the helper did not see it in the chat. Look there before you send it again."

Decided: Yes, this box and these words, by the owner, 23 December 2026.

- Yes, this box and these words (recommended): you write where you
  read, and each line tells you what to do next. Nothing under your
  hand moves when a red line comes: only the chat above gets lower.
- Yes, but without the "Send" button: Enter alone sends, and the box is
  wider. With only a mouse at hand you then cannot send.
- Yes, but shorter: "Not sent. Press Enter again." or "Not sent. Use
  Whatnot's own screen.", whichever helps, "Not sent: 12 too long." and
  "Maybe sent. Look at the chat first." Less to read, and you no longer
  see what went wrong.
- Other words, or another place: answer in your own words, with the
  line or the part and what it should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### After you press Enter, your line takes a moment to show in Whatnot's chat. How long is not known yet; the helper gives up after ten seconds, or eighteen at the very most. What should the box do meanwhile?

Decided: Keep your words and wait, by the owner, 23 December 2026.

- Keep your words and wait (recommended): you see the line until it is
  really there, and then the box is free for the next. What you type in
  that moment does not count.
- Empty at once, so that you can type the next line straight away: the
  one on its way shows above the box, as "Sending: yes, it is the
  original". The next can be sent only once that one is through. If it
  did not go, it stays up there with a button "Put it back".
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of chat-box (2026-12-23).** Every section written, from
the owner's wish on the shelf and the designs of `page-post`,
`action-guard`, `screen`, `run-sheet`, `quiet-chat` and `stop-all`. No
code landed. What the doc gives as tried was tried outside the
repository, in Chromium 159 with Playwright's own, on a throwaway box in
the shadow root of a lifted dialog. In sides 693, 474 and 315 wide, in
the windows of line 6, with six of the reasons, the longest among them:
the box and what lies under it stood still, and the place was 56 px high
without a reason and 88 to 160 with one, which in the smallest window
left the chat 160. An Enter was marked as a person's, its repeats as
repeats, one of a script's as neither, and one that ended a Japanese
word as part of it. Set to take no typing, the box kept the focus and
took nothing, and typing went on once it was let go. A click on the
button gave the focus back to the box. Not tried: the real `screen`, the
font of the owner's own computer, and the parts it stands on, which are
not built. Acceptance went from four draft lines to eight: the four are
lines 1 to 4, made observable, but for line 4, which now leaves out the
two keys that the designs of `screen` and `stop-all` have work in a box
too; the owner has settled the first of them.

affects: screen
