---
module: page-post
state: approved
approved: 2026-12-24
kind: page-actor
phase: 3
order: 9
depends: [types, lifecycle, action-guard, page-health, page-chat, fake-whatnot, fake-from-capture]
files: [src/page-post/**, e2e/page-post/**]
sources: [docs/sources/chat-box-note.md]
connectors: []
done_check: "pnpm -s unit src/page-post/ && pnpm -s e2e e2e/page-post/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-post", size: S, state: landed}
  - {id: 2, kind: build, title: "posting a line and seeing it land", size: M, state: todo}
---

# page-post: one line, posted in Whatnot's chat

## 1. Purpose

Posts one line in Whatnot's chat as the seller, through `action-guard`. It posts only a line that the seller typed or confirmed just now, or, from phase 6, one they approved beforehand (D15, D21). It cannot tell a line's origin from its words, so its face takes each kind as a type of its own: `chat-box` makes the first, `approved-words` will make the second.

## 2. Behaviour

A library in the page's script, which `chat-box` calls first, and
`spot-watch`, `polls` and `quiz` later. It puts one line in Whatnot's
own chat box, sends it, and says how it ended. It decides no words,
shows none, and sends nothing but to Whatnot's page. "Tried" in this
doc means on Chromium 159, on a page made for it, before the module
was written (Built).

**A line** is words together with the leave to post them once. This
module alone makes one, so that words alone cannot be posted. There is
one kind now, and `approved-words` brings the second in phase 6:

| Kind | Made by | From |
|---|---|---|
| sent | `sent`, with the event of the press and the words | a real press of the seller's, as [the guard](action-guard.md#2-behaviour) judges it: the Enter or the button that sends what they typed, or the button that confirms a blurb they were shown |

- White space at the ends goes, and each run of it inside becomes one
  space, a new line among them. That is how `page-chat` reads a line
  back.
- No line is made, and the press is not used up, where nothing is left
  (`empty`), or where the words begin with `/` (`command`). Whatnot
  takes such words for an order and not for a line: its help pages name
  `/raid`, which sends the viewers to another show.
- One line is posted once at most. Handed in again it is the guard's
  `spent`, and so is a thing that was not made here.
- That the words are those the seller saw is for the feature that calls
  `sent`: nothing here can tell.

**The way.** No builder has seen Whatnot's box (L5): the first two open
questions ask, and slice 2 finds it by the answers and by
`fakes/captured/outline.txt` (line 8).

| Step | It does | It goes on when |
|---|---|---|
| 1 | looks at the page (below) | nothing speaks against it |
| 2 | puts the words in the box | the box shows them, every character, and the **send button** is there and switched on |
| 3 | looks again, in the turn of the last press | all is as it was |
| 4 | presses the send button: the last press | the line is seen in the chat |

- Step 2 has a second, by the page's word and no fixed wait. The button
  is looked for only then: Whatnot may show it, or switch it on, with
  the first character.
- It is known by its shape and its word together, and the press is a
  person's whole one, both as [page-run](page-run.md#2-behaviour) has
  them. Where the owner says that there is no button, the last press is
  Enter in the box, step 2 is done once the box shows the words, and
  what this doc says of a missing button falls away.
- Whatnot's page lies beneath the helper's dialog and takes no focus,
  so nothing can be typed there as a person types. The words are set
  and the page is told, in a way that depends on what the box is. The
  outline shows which, and slice 2 builds the way for that one:

| The box is | The way (tried beneath a lifted dialog, the focus staying in it) |
|---|---|
| a field: `input` or `textarea` | its value is set, and an `input` event sent. Two of React's took it |
| an editable element | a `paste` event with the words as plain text; where the box does not then show them, its text is set and an `input` event sent. Of four kinds tried this served three: Lexical's, ProseMirror's and a plain one. Slate's showed the words and never switched its button on |

**What it looks at,** in this order. The first two it looks at
again in the turn of the last press, and that the box still shows the
line's words and the button is still there: if not, `stuck`.

| It looks whether | If not, the reason |
|---|---|
| `whole` finds the part `post` | `off` |
| the chat can be read: `whole` for `chat` | `unread`: a line could not be seen to land |
| the box is empty, or holds words of this module's own (below) | `filled`: the seller's own words are in it, which are let be |
| the words are no longer than the field's own `maxLength` | `long`, with that number. A script's words pass that limit unhindered (tried) |

**How it ends.** The answer is that it was posted, or a reason: one of
[the guard's](action-guard.md#2-behaviour), or one of these. After each
of these nothing was posted.

| Reason | When |
|---|---|
| `off`, `unread`, `filled`, `long` | as above |
| `stuck` | within the second of step 2, or at the last look, the box did not show the words, or had no send button to press |

- **Posted** means that after the last press the chat has a new line, a
  `say`, with the line's words. [page-chat](page-chat.md#2-behaviour)
  tells: `came` with such a line; or, where the chat was drawn anew, a
  `stood` with more of them than were given out before the press. A box
  that empties is no sign.
- A picture gives `page-chat` no characters. Where Whatnot draws an
  emoji as one, the line's words without their emoji count too. A line
  of emoji alone has none left then, and any viewer's emoji would pass
  for it: it is never seen, and ends as `notConfirmed`.
- Seen by nobody in ten seconds it is the guard's `notConfirmed`, and
  nothing is sent again (L3): the seller looks at the chat, and a new
  press is a new line.
- It cannot tell whose line it saw: a viewer who writes the very same
  words in those seconds counts as the seller. `page-chat` gives no
  mark for that yet (`docs/QUEUE.md`).

**It tidies up only before the last press.** Where the action ends
before that, "Stop everything" among the reasons, the box is emptied if
it still holds what was put there. After the last press nothing is
touched. A line that did not go may then stand in Whatnot's box, where
the seller finds it on Whatnot's own screen. The next line takes its
place, whichever feature sends it: until then the script remembers that
one line, for every poster alike, and nothing else (D17).

**The part `post`.** For as long as the poster lives, the seller hears
when posting is off (D10). Its one place is `box`. The button is none,
since it may come only with the words; a box without it shows at a press,
as `stuck`. The chat is read only while a line is on its way.

**What it leaves to others.**

- The words for each reason, whether the typed words stay in the
  seller's box after one, and the count of characters: `chat-box`.
- That a press is real, one post at a time, the least gap, the stop,
  every wait's end: `action-guard`. Finding and reading the chat:
  `page-chat`.
- Whatnot's commands: the seller types them on Whatnot's own screen.
- An answer to one viewer, a picture, a box inside a frame or a shadow
  root, and a kind of box that neither way serves: nobody has asked, or
  it is a design's to mend.

## 3. Interface

Its face is `src/page-post/index.ts`, which slice 2 writes, and the
build links each name here to its source.

```ts
// For a feature: a line from what the seller typed or confirmed.
function sent(event: Event, words: string): Result<Sent, NotSent>
type Sent                                   // sealed: made here alone, with nothing in it to read
type NotSent = NotPressed | { kind: 'empty' | 'command' }

function poster(life: Life): Poster
type Poster = { post(line: Line): Promise<Result<null, NotPosted>> }
type Line = Sent                            // phase 6: | Approved

type NotPosted =
  | { kind: 'off' | 'unread' | 'filled' | 'stuck' }
  | { kind: 'long'; most: number }
  | Refused | Unclear                       // action-guard's
```

- `Life` is `lifecycle`'s, `Result` is `types`', and `NotPressed`,
  `Refused` and `Unclear` are `action-guard`'s.
- `sent` is called in the handler of the press. It asks the guard's
  `pressed` itself, so a feature takes no leave of its own for a line.
- `poster` takes the life that `shell` started its caller with, and
  hands that one to the guard's `act`, in the lane `post`. The need of
  the part `post` stands in it. It needs no line in `shell`'s list.
- The promise always settles, and never with a throw.
- It grows by one more kind of line, with a maker of its own that takes
  a leave and approved words: a slice of this module, once
  `approved-words` is designed. `post` and the way do not change.
- A unit test of a feature gives a stand-in for `poster`, which answers
  with each reason, those of the guard among them.

**What it asks of others,** before slice 2 can start. A look of each has
taken it up, as a slice of its own in phase 3:

- Of `fake-from-capture`, its slice 5 ("The send button"): in the make
  and the outline, beside `box`, a spot `send` for the send button and
  `send-word` for its word. They come from the latest copy alone, those with
  a menu or form open left out, and it has to show all else that the map
  has too, the list of sales among it: the second open question asks for
  such a copy. That slice lands also with no button in the make. Where
  the owner sends with Enter alone, that is as it should be. Where the
  owner says that there is a button, slice 2 waits for one more slice
  there (line 8, `docs/QUEUE.md`).
- Of `fake-whatnot`, its slice 7 ("Posting a line"): a box that takes a
  line, and its button. That is switched off while the box is blank on
  the hand-made page, and in a make only where the copy has it switched
  off, which one with words in the box may not. A whole
  press of it, or Enter where the make has no `send`, puts the line in
  the chat as a `say` of the seller's and empties the box. A test holds
  the line back or has it refused with `posting`, has the box not take
  the words with `ignore`, takes the button away with `remove`, and asks
  with `posts` which lines were posted.

## Presentation

A person reads no word of this module's. While the part is off they
read `page-health`'s line, in `screen`'s notice, in the words that the
owner settled in [its doc](page-health.md#presentation): `Off: posting
in the chat. The helper cannot find what it needs for it on Whatnot's
page. Use Whatnot's own screen for it.` What a refused or failed line
says is the feature's to word, and to ask the owner: `chat-box`'s first.

## 4. Acceptance

All lines are slice 2's. Lines 1 to 7 are proved by unit tests in
`src/page-post/`, in jsdom under Vitest's fake clock, on the real
`lifecycle`, `page-health` and `action-guard`, with a stand-in for
`page-chat` and the guard's stand-in for a real press, on pages that the
tests make in the shapes that the outline shows. jsdom lacks
the two classes that a `paste` is made of (`ClipboardEvent` and
`DataTransfer`): should the box be editable, the tests bring small
stand-ins for them, and each case is proved on a box that takes the
`paste` and on one that does not. The fake's box takes none, so end to
end the words go in by the second way. Where a line
says so, it is proved too end to end in `e2e/page-post/`, set up as
[page-run's](page-run.md#4-acceptance) tests are: no extension, behind
`nowhere`, the project's own make in the fake, a bundle in a world of
its own, a dialog lifted over the page, a real press in it, and the real
`page-chat`. Where the owner says that Enter sends, the tests of lines 1
to 6 hold Enter in the box, pressed once, for the button, and a missing
button is not among line 5's cases. The build names each test's file.

1. A line that the seller sent appears in Whatnot's chat, once. With a button that is there from the start, and with one that comes or is switched on with the words, the box shows the words and the button is pressed once, by a whole press. The words are those of the line to the letter, markup and emoji among them, with the white space folded. The same line handed in twice is `spent` the second time, and the button is not pressed again. End to end: after a real press the fake says that one line was posted, with those words, and the focus is still in the dialog; a line of markup adds no element; two lines sent one after the other both land, in order. Proved by a test of each.
2. A line that the seller neither sent, confirmed nor approved cannot be handed to it. Code that hands `post` a text, a leave or a record of its own does not pass the type check. A thing not made here, put past that check, is `spent`, and the page is not touched. `sent` answers `notPressed` to a script's click, to a key a script made and to an event used before; `empty` to no words and to white space alone; `command` to words that begin with `/`, also after white space. After `empty` and `command` the same event still makes a line of other words. Proved by a test of each.
3. It answers "posted" only once the line can be seen in the chat. After the last press, with the box emptied and nothing told by `page-chat`, there is no answer; at `came` with a `say` of the words it is that it was posted. A `say` of other words, a `join` and a `notice` with the words, and such a `say` that stood or came before the press, give none. At a `stood` after the press the answer comes with one more such `say` than before it, and not with as many. A line of words and an emoji is seen in a `say` that lacks the emoji; one of emoji alone is not seen in a `say` with no text. End to end: with the fake holding the line back there is no answer, and once it lets go it is that it was posted. Proved by a test of each.
4. When it cannot tell whether a line went, it says so and does not try again (L3). With nothing seen it is `notConfirmed` 10 seconds after the press, not sooner, and at once when the life ends. The button was pressed once, also after a further hour of the clock. A new press with the same words is a new line. Proved by a test of each.
5. Where it cannot post, it does nothing and says why. With no box, and with two: `off`. With the chat not whole: `unread`. With other words in the box: `filled`, and they stand as they were. With a line one character longer than the field's `maxLength`: `long`, with that number; one just as long goes. With a box that changes the words or does not take them, and with no button, two, one of another word, or one that stays switched off: `stuck` at one second. In each nothing was pressed. Where the box's part or the chat is lost between the words and the last press, `off` or `unread`; where the words in the box change or the button goes, `stuck`; and the last press is not made. End to end: with the fake's button taken away, `stuck`, and the fake says that nothing was posted. Proved by a test of each.
6. Before the last press it leaves Whatnot's page as it was. Ended after the words were put in, by `stuck`, by the guard's `slow` and by "Stop everything", the box is empty a turn later; words that someone else put there meanwhile stay. After the last press, with an answer or without one, it touches nothing. Words of its own that stand there after a `notConfirmed` are replaced by the next line, which goes alone, also when another poster sends it and the first one's life has ended. When the life ends, the promise settles, and the module has no observer and no timer set. Proved by a test of each; the stop end to end too.
7. The seller hears when posting is off, and only then. With no box on the page, `health` hears `post` off at five seconds of the clock, with its line as Presentation has it, word for word, and hears it back within a second of the box being there. With a box and no button it never does. After the life has ended no line names it. Proved by a test of each.
8. It drives Whatnot's real page. Slice 2 first reads `fakes/captured/outline.txt`, which names `box`, `send` and `send-word` at their lines, `make.json` and the owner's answers, and its entry under Built says by what it knows the box and the button, which kind the box is, and whether an emoji is a picture in the chat. It builds where `page-chat` is built, the two fakes' slices are in, the make has `box`, and where the owner says there is a button `send` and `send-word` too, and the box and that button can be told by shape and word. Otherwise it builds nothing and reports the slice blocked. That Whatnot takes the words and the press, no test can show: it is the owner's try that ends phase 3. By hand.

## 5. Decisions

Each was taken by the helper that designed the module, on 2026-12-23,
and can be undone later. How Whatnot's box looks and works is not among
them: that is the open questions'.

| Decision | Why | What else was considered |
|---|---|---|
| A line holds its own leave, and `sent` makes both from the event of the press. Taken, for review. | Line 2 then holds at run time too: no code can make a line without a real press, and each press gives one line (D15, L22). | The leave handed in beside the words: any words fit any leave, a timer's too. The words as marked text: only the type check would hold it. |
| Words that begin with `/` are refused, before anything is done. This the seller feels. Taken, for review. | Whatnot's help pages name `/raid`, which sends the viewers to another show: that belongs on Whatnot's own screen (D10). A command shows no line of its words, so each would end as `notConfirmed`. | Letting them through: a slip, or an approved line of the host's, could empty a show. A list of commands to let through or refuse: Whatnot says that it adds more. |
| "Posted" is a new line of the same words, told by `page-chat` after the press. Taken, for review. | Line 3. One module reads the chat (L1). | The box emptying: it may do so when nothing was sent. The seller's name held against the line too: no reader gives it, and a wrong name would call each good line unconfirmed. To be weighed once `page-chat` marks the seller's own lines. |
| With the chat not readable, nothing is posted. Taken, for review. | Each line would end after ten seconds as not confirmed, though it went (L3). The notice already sends the seller to Whatnot's own screen. | Posting all the same: a seller who sends it again posts twice. |
| Words already in Whatnot's box are let be, unless they are this module's own from an unconfirmed line. Taken, for review. | They may be the seller's, half written. Its own left there would refuse every line after one that failed. | Emptying the box each time: the seller's words lost. Emptying it after an unconfirmed line: the page is touched while the line may be on its way. |
| The send button is pressed, and Enter only where there is none. Taken, for review. | Tried: the button sent the line in all but Slate's, and Enter did not in a plain form, where Chrome sends the form at a person's key alone. | Enter always. |
| The words are read back before the press. Taken, for review. | Tried: one kind of box did not take what another did, and typing by command (`insertText`) put nothing in any of the four editable ones, with no focus to be had. | Sending unread: half a line, or none. |
| A line longer than the field's own limit is refused and never cut. Taken, for review. | The seller chooses what to leave out. | Cutting it. Several lines of one: the gap, and one press for more than one post. |
| `depends` gains `types`, `lifecycle`, `page-chat`, `fake-whatnot` and `fake-from-capture`; the done-check the end-to-end tests. Taken, for review. | The chat is read by `page-chat`. jsdom has neither a lifted dialog, a second world nor a real `paste`, and each matters to how words go in. | Unit tests alone, as the draft had it. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D15 and D21 for whose
  words may go, D16 for how it acts, D10 for stepping aside.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L3, L5, L22.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and what a `page-*` module may use.
- [action-guard.md](action-guard.md): "A leave", "An action's way",
  "How it ends", "The least gap", "Which life"; `pressed`, `act` and its
  `step`; how a unit test makes a real press.
- [page-run.md](page-run.md): the pattern of an acting part. "A control
  is known by its shape and its word", "A press is a person's whole one",
  and how its end-to-end tests are set up.
- [page-chat.md](page-chat.md): `read`, `stood` and `came`, and how it
  folds white space. [page-health.md](page-health.md): `need`, `whole`,
  the line. [lifecycle.md](lifecycle.md): `watch`, `after`, `atEnd`.
  [types.md](types.md): a result, and how a sealed type is made.
- [screen.md](screen.md): "The two screens", for what lies over
  Whatnot's page.
- [fake-from-capture.md](fake-from-capture.md): "The outline", which
  slice 2 reads first, `box` in "The map", and "The send button".
  [fake-whatnot.md](fake-whatnot.md): "Posting a line", for what the
  fake answers a press.
- [chat-box.md](chat-box.md): the first to send a line, and words each
  reason. [spot-watch.md](spot-watch.md): sends a confirmed blurb.
  [approved-words.md](approved-words.md): brings the second kind of line.
- [eslint.config.js](../../eslint.config.js): what a `page-*` module may
  name.
- [sources/chat-box-note.md](../sources/chat-box-note.md): the owner's
  wish.

## 7. Open questions

### When you write in your show's chat on your computer, how do you send the line? The helper will do the same for you, and finds a button by the words on it.

Decided: Only with Enter, by the owner, 23 December 2026.

- With a button beside the box (recommended): answer with the word on
  it, or what the picture on it looks like and the word that shows when
  the mouse rests on it. Choose this too if both the button and Enter
  work: a button is the surer way for the helper.
- Only with Enter: there is no button. The helper then presses Enter in
  Whatnot's box. This works with most boxes and not with all, and only
  your try on a show can tell.
- Something else: answer with what you do, step by step.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Is the newest saved copy of Whatnot's page in the project one that you made late in a show, with a few words in the chat box, not yet sent, and your sales on the screen? Copies with a menu or form open do not count here. The button that sends may show only while words stand there. The builders' test page is made from the newest copy that counts, so that one has to show all of it. It does not keep the words themselves.

Decided: Yes, it is in, but without the sales: the copy of 24 December
  2026 at 00:43:01 has words in the chat box, not yet sent, and the
  products beside it. Whatnot never shows the sales and the products
  together; the sales are in the copy of 23 December at 23:26:41, which
  has words in the box too. No button to send comes with the words: the
  one button beside the box, an icon, stands there with the box empty
  too, by the owner, 24 December 2026.

- Yes, it is in (recommended): late in a show, with no menu or form
  open, type a few words in the chat box, press Capture, and hand the
  file over as you did the others. Where Whatnot lists your sales, have
  the list in sight: the same copy then serves for reading them. Answer
  this once a conversation has told you that the file is in the project.
- It is not needed, the button is there all the time, or there is none:
  the newest copy with no menu or form open then shows all there is to
  see.
- Not yet: this part waits, and with it the box to type in on the
  helper's screen. Without it the helper would press a button on your
  live show by a guess.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Before your show is live, can you already type in Whatnot's chat box? If the box is not there yet, the helper's notice reads after five seconds: "Off: posting in the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it." The line goes by itself once the box is there.

Decided: Yes, the box is there before I go live, by the owner, 23
  December 2026.

- Yes, the box is there before I go live (recommended): the line then
  shows only when something is wrong, and nothing needs to change. You
  said the same of the chat itself.
- No, it comes only once I am live: before that you read the line for a
  while with nothing wrong. The helper cannot tell "not there yet" from
  "Whatnot changed its page", so it says the same for both.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

## 8. Built

**1, the design of page-post (2026-12-23).** Every section written, from
the designs of `action-guard`, `page-run`, `page-chat`, `page-health`,
`fake-from-capture` and `page-capture`, and the stubs of the features
that post. No copy is in `captures/` yet, so nothing of Whatnot's box was
seen. What is said of `/raid` is from search excerpts of Whatnot's help
pages, which could not be opened from here. No code landed. Tried outside
the repository in Chromium 159, from a world of its own beneath a lifted
dialog, on a made-up page with six boxes: two of React's fields, and
editable ones of Lexical, Slate, ProseMirror and a plain one. Beyond what
Behaviour and Decisions say: a line with markup and an emoji came through
to the letter in all but Slate's; the box was emptied again in all six,
and each button went off with it; the focus stayed in the helper's dialog
throughout. Not tried: `action-guard` and `page-chat`, which are not
built, the fake's page and a make. Acceptance went from four draft lines
to eight: the four are lines 1 to 4, made observable, and lines 5 to 8
hold what the design added.

affects: fake-from-capture, fake-whatnot

**A look (2026-12-23),** after `fake-from-capture`'s looks and
`fake-whatnot`'s, with no trial. Both took up what this design asks, as
slices 5 and 7, and Interface says what each gives. New to this design:
the copy with words in the box has to be the newest, but for those with
a menu or form open, and to show the rest too, which the second open
question now asks for; the make may come without the button, and where
the owner says there is one, slice 2 then reports itself blocked (line
8); and the fake's box takes no `paste`.
