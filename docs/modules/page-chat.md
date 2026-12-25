---
module: page-chat
state: built
approved: 2026-12-23
kind: page-reader
phase: 2
order: 5
depends: [types, lifecycle, page-health, fake-whatnot, fake-from-capture]
files: [src/page-chat/**, e2e/page-chat/**]
sources: [docs/sources/idea.md]
connectors: []
done_check: "pnpm -s unit src/page-chat/ && pnpm -s e2e e2e/page-chat/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-chat", size: S, state: landed}
  - {id: 2, kind: build, title: "reading the lines and telling their kinds", size: M, state: landed}
---

# page-chat: each chat line, as it arrives

## 1. Purpose

Reads Whatnot's live chat in the page and gives out each line as an event: who, what, and what kind it is, a message, a "joined" line or another notice. It reads only, saves nothing (D17), and treats every line as a stranger's text (D15).

## 2. Behaviour

A library in the page's script, which the features call:
`quiet-chat` and `questions`, later `polls` and `quiz`. It has no
words of its own, changes nothing in Whatnot's page, and sends
nothing.

**The chat** is one place, `lines`: the element of Whatnot's page
whose children are the chat's lines. The reader knows it by what a
saved copy keeps of it, and never by a class name (L1): in a
`section` with an `h2`, the `section` beside that heading has one
box that scrolls, a `div` with a `tabindex` of 0 and no role, and the
lines stand two `div`s inside it. Each of the owner's eleven copies has
one such place. The reader sets a need for the part `chat` with
[page-health](page-health.md#2-behaviour), which looks for the
place, and says when it is lost and when it is back.

**What it tells.** `read` hands a listener the chat's lines, as
plain data ([types.md](types.md#2-behaviour)):

| When | `hear` is told |
|---|---|
| the chat is found: within `read` where it is there, and each time it is found again | `stood`: every line that stands in it then, in the page's order. With none, an empty list |
| lines come | `came`: the new lines of one word of the page, together and in order |
| lines were given out, and none of them stands in the chat any more | `stood` again, with what stands then: it begins anew |
| the chat is not found | nothing. After five seconds `page-health`'s line names the chat (Presentation) |

**New** is a line that stands after every line given out: the
reader takes Whatnot to add a line at the chat's end, as the fake
does. No copy shows which end it is, so the owner's try does
(line 6). Whatnot may take lines out, old ones at the top or the
very last: nothing is told, and the next lines still come, once. A line that
Whatnot puts in above a line given out, or between two, is an older
one come back: it comes to nobody as new, also where the lines
below it go in the same turn or later, and is in each later `stood`. A line is read as it comes, and words that change in it
afterwards are not told. Where the chat is found again as another
element, or every line in it was made anew, the reader cannot know
a line again: `stood` says so, and what to do with lines that it
held before is the listener's.

**A line** is its number and its kind, with that kind's words:

| Kind | The line | Holds |
|---|---|---|
| `say` | has the shape of a message, and is no join | `who` and `text` |
| `join` | has the same shape, and its whole text is a join's: `joined 👋` | `who` |
| `notice` | has a shape that the reader does not know | `text`: all the line's words |

- The shape of a message is names and nesting: a button with the
  viewer's picture; beside it a `div` with a button that holds the
  name, over a `span` with the words. Every line in the owner's copies
  has it, with a picture or a letter, with no badge after the name, one
  or two, and once with a link in the words. The picture, the badges
  and what stands inside the words count for nothing.
- Whatnot makes a join as it makes a message (the owner, first open
  question), so its words alone tell it: the whole text, exactly
  `joined 👋`. The hand is a character: no copy has a picture in a
  line's words. A message that reads `joined`, or has a word more, is a
  `say`. A viewer who types just `joined 👋` is taken for a join, as the
  owner chose. The words are a closed list in this module.
- A notice that Whatnot makes as a message cannot be told from one, and
  is a `say`.
- A line of a shape that the reader does not know is never dropped
  and never guessed at: it is a `notice` with all its words, so the
  seller still reads it (D10).
- Words are the characters of the line's texts, with the white
  space at their ends gone and each run of it one space. A picture
  gives no characters. In a `notice` the words of two elements have a
  space between them, so that a name never runs into what follows.
- `n` is a line's own number: counted up from 1 as lines are first
  read, the same for every listener, and kept for as long as its
  element stands in Whatnot's page. An element that is taken out
  and comes back below, in one turn or later, is a new line. The numbers go with the reading:
  the next first listener's begin at 1.

**One reading serves every listener.** It starts with the first
and stops with the last: no line in `shell`'s list. A listener set
later is told `stood` at once, each line with the number it bears,
and from then on what the others are told. Lines that came in that
very turn are told to the others first. A listener that throws
keeps no other from hearing, and the chat stays whole: its error is
handed to the browser as an uncaught one of the script's own world.

**It ends** for a listener when that listener's life does, or at
the function that `read` gave back. On a life that is over, `read`
sets nothing. When the chat is lost, all that the reader set goes
with the life that `page-health` gave it.

**What it never does.** It keeps no word of the chat (D17): of a
line given out it remembers the number alone, for as long as the
line stands in the page. It uses no AI (D4). `who` and `text` are a
stranger's words: whoever hears them shows them as text, and sends
them nowhere (D15).

**What it leaves to others.**

- Which lines show, and how; leaving the joins out; telling a
  question, a vote or an answer: the features'. So is what a
  feature's place shows while the chat is off, which it hears from
  `health`.
- Posting, and the box to type in: `page-post`.
- A chat inside a frame or a shadow root, a page where two elements
  fit: nothing is built on a guess, and it is a design's to mend.
- Calling the chat off should Whatnot make its messages another way
  and leave the chat's element: each then reads as a notice, whole
  (`docs/QUEUE.md`).
- Whose line it is, the seller's own or a moderator's; a seller
  whose Whatnot is not in English; a chat that takes lines out and
  puts them back as it is scrolled: `docs/QUEUE.md`.

## 3. Interface

Its face is [src/page-chat/index.ts](../../src/page-chat/index.ts):
`read` and, as types, `Chat`
([read.ts](../../src/page-chat/read.ts)) and `Line`
([line.ts](../../src/page-chat/line.ts)).

```ts
function read(life: Life, hear: (event: Chat) => void): Stop

type Chat = PageEvent<'stood' | 'came', { lines: readonly Line[] }>
type Line = { n: number } & (
  | { kind: 'say'; who: string; text: string }
  | { kind: 'join'; who: string }
  | { kind: 'notice'; text: string }
)
```

- `Life` and `Stop` are `lifecycle`'s, and `PageEvent` is `types`'.
  A feature calls `read` with the life that `shell` started it
  with, or a part of it.
- Its part with `page-health` is `chat`, which that list has. The
  finder gives, under the name `lines`, every element that fits.
- The kinds are the fake's own for a line of chat
  ([fake-whatnot.md](fake-whatnot.md#2-behaviour)), and the pieces
  of a make.
- A unit test of a module that hears the chat gives a stand-in for
  `read`, which hands it events of the test's own: an event is
  plain data, and the shapes of Whatnot's lines stay in this module
  alone. That a feature reads the real chat is proved end to end,
  in its own tests and in the walkthrough.

## Presentation

A person reads no word of this module's. While the chat is off
they read `page-health`'s line, in `screen`'s notice, as
[its doc](page-health.md#presentation) has it and asks it of the
owner: `Off: the chat. The helper cannot find what it needs for it
on Whatnot's page. Use Whatnot's own screen for it.` The second
open question asks whether that is right before a show is live.

## 4. Acceptance

Lines 1 to 5 and 7 are proved by unit tests in `src/page-chat/`, in
jsdom under Vitest's fake clock, on the real `lifecycle` and
`page-health`, on pages that the tests make with lines in the
shapes that the outline shows. Where a line says so, it is proved
too end to end in `e2e/page-chat/`: in Playwright's own Chromium
with no extension loaded, behind `nowhere`, with the project's own
make handed to the fake. No feature calls `read` yet, so the test
does, from a bundle of its own in a world of its own, as
[page-video's](page-video.md#4-acceptance) does. There it asks
`whole` and waits out no timer.

The fake words its own join `joined`, with no hand. Until it has the
owner's words, the end-to-end tests play the standard show with each
join as a `say` of `joined 👋`, which the make draws alike: that is a
join as Whatnot's page has it.

1. Each line in Whatnot's chat is given out once, in order, with its kind. With three lines standing, `hear` is called within `read`: `stood`, with the three in the page's order, numbered 1 to 3. Lines added after that come a turn later as one `came`, in order, with the next numbers: a `say` with its `who` and `text`, a `join` with its `who`, a `notice` with its `text`, the white space at the ends gone and each run one space. A listener set later is told `stood` at once, with the same numbers, and then what the first is told. What `hear` is handed comes back the same from a structured clone. End to end, with the standard show moved through its two minutes in steps: the lines given, `stood` and `came` together, are the show's `say`, `join` and `notice` happenings and each sale's notice, in order, each once, with its kind: a `say` and a `join` with their words to the letter, a `notice` with its words in its `text`. The message that would be markup has its own characters as its `text`, and adds no element. Proved by a test of each, in `src/page-chat/given-once.test.ts` and `e2e/page-chat/lines.spec.ts`.
2. A "joined" line is told from a message that only holds the word. A message whose only word is `joined` is a `say` with that text. A line whose whole text is `joined 👋` is a `join`, with a picture, a letter or badges beside its name; with a word more or another word it is a `say`. A line of a shape that the reader does not know is a `notice` with all its words. A message with a link in its text is a `say`, with the link's characters in the text. End to end: the standard show's message whose only word is "joined" is a `say`, and each of its joins a `join`. Proved by a test of each, in `src/page-chat/kinds.test.ts` and `e2e/page-chat/lines.spec.ts`.
3. A burst of many lines at once loses none and does not slow the page. 500 lines added in one turn come as one `came`, all 500 in order, and so do 500 added one by one in a turn. Through a minute in which a test adds 600 lines in 60 turns, `hear` is called 60 times, with 600 lines in all, each once. By a count of the test's own, the observers set through that minute are two: `page-health`'s, and one on the chat's own element, for its children alone. End to end: with a show of 500 lines at one time, the 500 come, in order, each once. On Chromium the reader spends no more than 10 ms, which is less than a frame, on such a burst with 2,000 lines standing: 6.5 ms at most in eight tries on Chromium 159, on a page of 63,013 elements. Proved by a test of each, in `src/page-chat/burst.test.ts` and `e2e/page-chat/lines.spec.ts`, and the measure by hand.
4. When Whatnot's chat cannot be found, it says so through `page-health` and gives out nothing. With no element that fits, and with two: `hear` is not called, `whole` says no for `chat`, and at five seconds of the clock `health` hears `chat` off, with its line as Presentation has it, word for word. After the chat's element is taken out of the page, lines added to it are given to nobody. Put back as another element, within a second of the clock `hear` is told `stood` with the lines that stand, under new numbers, and no part was called off. End to end: after the fake's `remove` of the chat, and after its `remake`, `whole` says no and the show's next lines are given to nobody; after `restore`, `hear` is told `stood` with the chat as the show stands, and the fake was asked for no page; after `rename`, the show's next lines come, each once. Proved by a test of each, in `src/page-chat/lost.test.ts` and `e2e/page-chat/lost.spec.ts`.
5. It keeps its place in a chat that Whatnot changes. After 50 lines are taken out at the top, nothing is told. After the last line given is taken out and three are added, those three come. Lines put in above the first, and between two that were given, come to nobody, also where the line below them is taken out, in the same turn or later, and are in the `stood` of a listener set after. Where such a line alone still stands, `hear` is told `stood` with it. A line whose words change after it was given is not told again. Where every line is put in anew in one turn, `hear` is told `stood`, with what stands, under new numbers. Where the chat is emptied, `stood` with no line; the next lines `came`. Proved by a test of each, in `src/page-chat/keeps-place.test.ts`.
6. It reads the chat of Whatnot's real page. The finder and the shape are written from `fakes/captured/outline.txt`, and in each of the owner's eleven copies the finder gives one element, whose 93 lines all have the shape of a message. That a join reads `joined 👋` is the owner's answer to the first open question. That it is so on a real show, and that Whatnot adds a new line at the chat's end, is the owner's try that ends phase 2. By hand.
7. It leaves with its life, leaves nothing, and changes nothing. After the function that `read` gave back is called, and after the listener's life has ended, `hear` is not called again though lines come. Of two listeners with a life each, the second goes on hearing after the first one's life has ended. With the last one gone, `whole` says no for `chat`, and the module has no observer set. On a life that is over `read` sets nothing and calls nothing. Where one listener throws, the other is told the same lines, the next lines still come to both, `whole` says yes, and the error reaches the `error` event of the script's own world, once for each throw. Through a round of found, read, lost and back, an observer of the test's own on the page's root, for elements, attributes and texts, sees no change but the test's. Proved by a test of each, in `src/page-chat/leaves.test.ts`.

## 5. Decisions

Each can be undone later. "Kept" is as the owner answered on that day;
"for review" was taken by the helper that built the module, on
2026-12-24. What a join's line reads, and what is said before a show is
live, are not among them: those are the open questions.

| Decision | Why | What else was considered |
|---|---|---|
| A line's kind is told by its shape, and a join by its shape and its word together. All else is a `notice` with its words. Taken, and kept, as the owner answered on 23 December 2026. Since a join is made as a message is, a line of that shape with other words is a `say`, by the owner's answer to the first open question. | The words guard a message that only holds `joined`. A join that is not known shows as a message, which is the chat as Whatnot has it: the safe side to fail on (D10). | The word alone, found anywhere in a line: a viewer who types it is hidden. The shape alone: no word to ask for, and right in any language, but the wrong side to fail on. A list of every kind of notice: no copy shows them all (L5). |
| A line of a shape that the reader does not know is a `notice`, and the chat stays whole. Taken, and kept, as the owner answered on 23 December 2026. | Whatnot's chat has kinds of line that no copy has shown yet, and one of them must not take the chat from the seller mid-show (D10, L4). The break that would be silent, the chat made another way, is lost at the finder and said by `page-health` (L1); a new shape is seen in the owner's next copy. | Calling the chat off at the first line not known: one rare notice, and the seller is sent to Whatnot's own screen. Dropping such a line: a loss that nobody sees. |
| The chat is one place, found by a finder written from the outline; the shapes are kept in this module, and held to the make by an end-to-end test. Taken, and kept, as the owner answered on 23 December 2026. | Nothing of the page is seen before the owner's copies (D12), so a finder written today would be a guess, as the hand-made fake is. `fake-from-capture`'s map finds the same place in a copy, for tests alone: the test on its make fails when the two part, or when a later copy changes a shape (L1). | A finder guessed now, as a `log` role: built on nothing. The reader using that map at run time: a tool for tests, over a copy's tree and not the page. |
| New is what stands after every line given out. Where none of those stands any more, it begins anew and says so. Taken, and kept, as the owner answered on 23 December 2026. | Tried: it held with lines taken out at the top, the last one taken out, older ones put back above, and the whole list made anew, with no line twice. It needs no id of Whatnot's, of which a copy keeps none, and no word remembered (D17). Whether Whatnot's chat drops old lines then counts for nothing. | Every element added taken as new: older lines that come back are given twice. Lines known again by their name and words: a guess, a viewer may say a thing twice, and the chat would be kept. |
| Lines are handed over a word of the page at a time, as `stood` or `came`, each with a number, from one reading for every listener. Taken, and kept, as the owner answered on 23 December 2026. | A burst is then one call, and a feature draws once for it (D1). Tried on a page of 40,000 elements with 2,000 lines standing: 500 lines in one turn were one call and under 2 ms; 600 over 60 frames were 60 calls and under 5 ms in all; the first 2,000 took 10 ms. The number lets two features speak of one line with no element handed on ([types.md](types.md#2-behaviour)). `stood` is what a feature needs after a loss, and what one set later needs. | A call for each line: 500 draws for a burst. A reading for each listener: every line read four times once the host is built. A `lost` event of its own: `health` says it already, for every part. |
| A line's words are the characters of its texts, with white space folded; a picture gives none. Taken, and kept, as the owner answered on 23 December 2026. | It is what the seller would read on Whatnot's page, and plain text (D15). How Whatnot's page holds a picture in a line is not seen, and a label of one may be a stranger's words as well. | A picture's label taken as words: to be weighed once the outline shows one in a line. |
| The viewer's picture and what stands after the name count for nothing in a message's shape. Taken, for review. | The copies show a picture or a letter, and three makes of badge, alone or two together. A badge that no copy shows would else make a message a notice, with the badge in its words. | Each make of badge on a list: the next new one is a notice. |
| The finder goes from the heading to the lines step by step. Taken, for review. | Nothing that Whatnot puts inside a line, as a box that takes the focus, can be taken for a second chat. Should a step change, no place fits, and `page-health` says so (L1). | Any box that scrolls below the section, as the map of `fake-from-capture` has it: two fit where a line holds one. |
| Proved by unit tests, and end to end on the project's own make; the done-check runs both, and `depends` gains `fake-whatnot` and `fake-from-capture`. Taken, and kept, as the owner answered on 23 December 2026. | The rules of reading are a tree and a turn, which jsdom gives. That the shapes are Whatnot's can only be held on the page that the fake draws from the owner's copies, so the build waits for the make (line 6). | Unit tests alone: the shapes proved against the tests' own copy of them. The hand-made fake: a guess, on which no reader is built. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D12 for what a copy
  keeps, D15 and D17 for a stranger's words, D10 for why the chat
  stays, D4.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L4, L5.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  what a `page-*` module may use, and how it treats text.
- [page-health.md](page-health.md): `need`, `whole`, `health`, the
  life that `each` gets, the rule of exactly one, and
  Presentation's line. [lifecycle.md](lifecycle.md): a life,
  `watch`. [types.md](types.md): the shape of an event.
- [fake-from-capture.md](fake-from-capture.md): "The outline",
  by which the finder and the shape are written; "The map" for `lines`
  and the pieces `say` and `join`.
  [page-capture.md](page-capture.md): what a copy keeps of an
  element.
- [fake-whatnot.md](fake-whatnot.md): the standard show and its
  hard lines, a show of a test's own, `remove`, `remake`, `restore`
  and `rename`, a make, `nowhere`.
- [page-video.md](page-video.md): the pattern of a reader's doc,
  and of an end-to-end test with no extension.
- [quiet-chat.md](quiet-chat.md), [questions.md](questions.md),
  [polls.md](polls.md), [quiz.md](quiz.md): the listeners.
- [idea.md](../sources/idea.md): the owner's own words on the
  "join" messages.
- [eslint.config.js](../../eslint.config.js): what a `page-*`
  module may name.
- [find.ts](../../src/page-chat/find.ts): the finder.
  [line.ts](../../src/page-chat/line.ts): a line's shape and kind, and
  a join's words. [chat.ts](../../src/page-chat/chat.ts): which lines
  are new, and their numbers.
  [read.ts](../../src/page-chat/read.ts): the one reading and its
  listeners.
- [with-chat.ts](../../e2e/page-chat/with-chat.ts): the reader in a
  bundle, beside the fake.

## 7. Open questions

### When a viewer comes into your show, what does the line in Whatnot's chat say, word for word? The helper tells these lines from real messages by how the line is made and by its words together, and your saved copies of Whatnot's page hold no words, so the builders cannot see them.

Decided: The line reads: joined 👋 (the word joined and a waving hand),
  under the viewer's name, the same way the viewers' comments appear.
  Nothing else is in it. So a join and a message may be made exactly
  alike on Whatnot's page. Where the copy shows them alike, a line is a
  join when its whole text is exactly joined 👋 and nothing more, also
  should a viewer have typed just that; the owner chose this knowing it,
  and Show joins brings such a line back. A line with any other word in
  it is never a join. Being made alike is then no reason to report the
  slice blocked, as line 6 has it. Whether the hand is a character or a
  picture is for the copy to show, by the owner, 23 December 2026.

- The viewer's name, and then the one word "joined" (recommended):
  as in "watchfan22 joined", with nothing after it. It is what the
  builders took from your own words, and one tap if it is right.
- The viewer's name, "joined", and something after it, as a waving
  hand or more words: answer with a line exactly as it reads, with
  everything that comes after the name.
- Something else: answer in your own words, with a line exactly as
  it reads in the chat. If there is more than one way such a line
  reads, give each.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Before your show is live, is the chat already on Whatnot's page? If it is not there yet, the helper as designed cannot find it, and after five seconds its notice reads: "Off: the chat. The helper cannot find what it needs for it on Whatnot's page. Use Whatnot's own screen for it." The line goes by itself once the chat is there.

Decided: The chat is there before I go live, by the owner, 23 December
  2026.

- The chat is there before I go live (recommended): then the line
  shows only when something is wrong, and nothing needs to change.
- The chat comes only once I am live, and the line may show until
  then: the helper cannot tell "not there yet" from "Whatnot
  changed its page", so it says the same for both and never stays
  silent about a break. Before you go live you read the line for a
  while with nothing wrong.
- The chat comes only once I am live, and the helper should say
  nothing until the chat has been there once: no line before the
  show. Should Whatnot change its page so that the helper never
  finds the chat, you see an empty chat and no word why.
- Blocks the build: no
- Can be undone: yes
- Decides: the owner

### The chat reader is built and works by your answer: a join is a line that reads exactly "joined 👋". But the practice page that the builders test on still writes joins as "joined", without the hand, and the plan says the practice page is to be put right as well. May the chat reader go in before that is done?

Decided: Yes, put it in now, and the practice page right after, by the
  owner, 24 December 2026.

- Yes, put it in now, and the practice page right after (recommended):
  until then the reader's own tests play each join as a line that reads
  "joined 👋", which is how you say Whatnot shows it. Nothing you see on
  a show depends on the order, and the next parts can go on.
- No, put the practice page right first: the reader waits, finished,
  until the practice page writes "joined 👋" by itself. Its tests then
  need no stand-in for a join, but the quiet chat and the questions list
  wait too.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-25, in one build slice after the design of
2026-12-23. What both settled is in the sections above. The fake's
join has yet to read `joined 👋`, as the owner gave it.
affects: fake-whatnot
