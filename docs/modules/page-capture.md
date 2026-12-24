---
module: page-capture
state: built
approved: 2026-12-22
kind: page-reader
phase: 1
order: 7
depends: [types, lifecycle, shell, fake-whatnot]
files: [src/page-capture/**, e2e/page-capture/**]
sources: []
connectors: []
done_check: "pnpm -s unit src/page-capture/ && pnpm -s e2e e2e/page-capture/"
review: false
slices:
  - {id: 1, kind: design, title: "the design of page-capture", size: S, state: landed}
  - {id: 2, kind: build, title: "the scrubber: structure kept, every text replaced", size: M, state: landed}
  - {id: 3, kind: build, title: "the capture button and the saved file", size: S, state: landed}
  - {id: 4, kind: build, title: "its tests hold under the helper's screen", size: S, state: landed}
  - {id: 5, kind: build, title: "a menu open at the press is in the copy", size: S, state: landed, phase: 2}
---

# page-capture: a copy of Whatnot's page, structure only

## 1. Purpose

Saves a copy of Whatnot's seller page for the builders, at one press of the owner's (D12). The copy keeps the page's structure alone: every text is replaced with made-up text, and scripts, addresses, pictures and ids are dropped, before anything leaves the browser. It sends the copy nowhere: the owner gets a file, and adds it to the repository's `captures/` folder.

## 2. Behaviour

A part of the page's script, which `shell` starts on the seller live
page, with two operations behind it. It needs no background part,
asks the door nothing and keeps nothing.

**What it reads.** The page as it stands at the press, from its
root down: elements, attributes, texts and comments, in a way that
a form's own fields cannot stand in (line 8). The page is read once
into plain data, and the copy is made from that. It reads no value
typed into a field, nothing of a picture or the video but its
element, and the inside of no frame and no shadow root. It changes
nothing in the page.

**The copy.** `scrub` gives the page's tree again, with nothing in
it that the page wrote but the names of its elements. All else in a
copy is a word from the helper's own closed lists, or made up.

| On the page | In the copy |
|---|---|
| an element | its name, at its place. A name that is not plain (small letters, digits and hyphens, 30 at most), or that the check below would refuse, as `script-x` and `sk-` with 16 more, is written `unknown` |
| a text | a made-up text. White space alone is left out |
| `script`, `style`, `link`, `meta`, `base`, `noscript`, `template`; a comment | left out, with all inside |
| a picture: `img`, `canvas`, `video`, and what is not HTML, as `svg` | the element alone, with nothing inside |
| kept as it is: `role`, `type`, `dir`, `contenteditable`, and the states `aria-hidden`, `-expanded`, `-selected`, `-checked`, `-pressed`, `-disabled`, `-busy`, `-modal`, `-atomic`, `-live`, `-haspopup`, `-current`, `-orientation` | the words of its value that are on that attribute's own list, each once. With none, left out. An empty `contenteditable`, which says `true`, stays empty |
| a flag: `hidden`, `disabled`, `checked`, `selected`, `readonly`, `required`, `multiple`, `open`, `inert` | the flag, with no value |
| a small number: `tabindex`, `aria-level`, `colspan`, `rowspan` | a whole number of three digits at most, with a minus or without, or left out |
| a label: `aria-label`, `-description`, `-placeholder`, `-roledescription`, `-valuetext`, `-valuenow`, `-valuemin`, `-valuemax`, `alt`, `title`, `placeholder`, `value`, `label` | the attribute, with a made-up text. An empty one, or one of white space alone, stays empty |
| `href` of an `a` or an `area` | `https://example.invalid/` |
| `id` | a made-up one, `id-1`, `id-2` and so on, where something in the copy points to it. Otherwise left out |
| a pointer: `for`, `list`, `form`, `headers`, `aria-labelledby`, `-describedby`, `-controls`, `-owns`, `-activedescendant`, `-details`, `-errormessage` | the made-up ids of what it finds, or left out |
| any other attribute: `class`, `style`, `src`, `data-…`, `on…`, one of another namespace and all that is on no list | left out |
| what the helper put there: the elements `scrub` is given, and its marks, each attribute whose name begins `data-whatnot-helper`, and the `popover` of a `video` that bears one | left out, and not counted |

Of two elements with one id a pointer finds the first. `for`,
`list`, `form` and `aria-activedescendant` name one id; the other
pointers, and an `output`'s `for`, name a list.

A name or a word may be added to a list of these kinds. A new kind
is a design's.

**A made-up text** is a word for its kind and a number of its own,
counted from 1 in the page's order through texts and labels alike.
No two are the same, and none says how long the text was.

| Kind | The text, white space at its ends aside | As |
|---|---|---|
| `Time` | groups of digits with colons between | `0:27`, `1:02:33` |
| `Money` | a number with a money sign before or after it | `$25`, `25 €` |
| `Number` | digits and their marks, white space among them, with at most a sign before and `%`, `K`, `M` or `+` after | `132`, `1,204`, `1.2K`, `50%` |
| `Text` | all else | `joined`, `3 bids`, `Sold for $25` |

**Its form.** A copy is lines of markup: an element's opening, a
text or an element's closing to a line, indented by one space for
each level of depth. An empty element is one line, and one that
HTML never closes is written as `<br/>`. A value stands in double
quotes, a flag as `hidden=""`. Read as XML, the lines give the
page's tree as it was. HTML's own reading moves elements where a
page nests what HTML forbids, as a `div` in a `p` (tried).

**The counts.** With the lines, `scrub` gives what it took out:
`texts`, each text and label replaced; `addresses`, each `href`,
`src`, `srcset`, `action`, `formaction` and `poster`; `scripts`,
each `script` and `on…` attribute; `pictures`, each picture of the
table; `ids`; `others`, every other attribute, element and comment
left out; and `unread`, each `iframe` and shadow root, whose inside
it did not read. The inside of what is left out, as of an `svg`, is
counted too: its scripts, addresses, ids and frames as such, and
each other element, attribute and comment under `others`. A text in
there is not counted, for none stands in its place.

**The file.** `fileOf` puts the top before the lines, as one
comment, and names the file (Presentation). It is plain text, all
of it ASCII. It first checks the whole text for the four things
that the project's check of a saved copy refuses: `<script`, an
address other than the made-up one, what looks like an email
address, and what looks like a token, as that check has each. With
the lists that cannot happen; if it does, the answer is `unclean`,
with no file.

**The press.** The part shows one button. A real press of it, by
mouse or by key, makes the copy and the file and hands the file to
Chrome, all within the press, and the box says what happened
(Presentation). A press that the page's own script makes does
nothing (D16): tried without that, each one started a download.

By mouse the copy is of the page as the button goes down, and is
handed to Chrome at the click. The helper hears it at the window,
before any listener of Whatnot's but one set there, to hear first,
before the helper started. So a menu that closes at a press
elsewhere is in the copy, open. A press let go elsewhere saves
nothing, and what it made is dropped at the next press or with the
life. A press by key makes the copy at the click, and so never takes
an earlier one's. The box says what happened at the click, and not
before: also where the making failed as the button went down.

It has failed where the answer is `unclean`, and where anything
threw on the way. What was thrown is handed to the browser as an
uncaught error of the script's own world, which Whatnot's page does
not see. Either way nothing is handed to Chrome.

**The save.** Chrome is handed the text as a link to save under the
file's name. The link is never in the page and leads to the
browser's own memory: no request is made, and Whatnot's page sees
the press on the box and nothing more (tried). Chrome saves the
file with the seller's downloads, or asks where, as the seller has
set it, and does not tell the helper which. A second press saves a
second file.

**Where the button stands.** The part is handed a way to a **seat**
at its start: a place for the button, a way to show a line, and the
helper's elements that a copy leaves out. It draws its button there,
shows its two lines there, and knows nothing of whose seat it is.
With no way handed in, or one that gives no seat, it takes its own:

**The box**, one element of the helper's own at the page's root,
with an open shadow root, in the bottom left corner. Its lines show
under the button. Neither a style of Whatnot's page, one marked
`!important` among them, nor a content policy that allows no style
changes how it looks (tried).

Once the helper has a screen, the button stands in that screen's
`tools`, in the corner's row on both screens, and its lines show in
the notice, as the owner answered the third open question
([screen](screen.md#2-behaviour)). The slice of `screen` that puts
the screen on the list of the page's parts hands its seat to this
part in the same landing: the box is never under the lifted screen,
and nothing in `src/page-capture/` changes. Where
`screen` gives no place, the box stands as before. Whichever it is,
the button and its line leave with the life. On the helper's screen
the line makes the video a little smaller for as long, as any line
of the notice does, which Whatnot's page can see.

**What it leaves to others.**

- Getting the file into `captures/`: the owner's, and
  `try-capture`'s to walk through.
- Reading a copy back, and the fake's page from it:
  `fake-from-capture`.
- The words on Whatnot's page, of which a copy has none (D12):
  `docs/QUEUE.md`.
- A menu that closes as the mouse leaves it is gone before the press,
  and one closed by such an early listener may be (not tried).
  Where Whatnot's page has lifted a dialog of Chrome's own, no press
  reaches the button (tried, as the first): `docs/QUEUE.md`.
- Handing over the seat in `screen`'s `tools` and notice: `screen`'s,
  in the slice that starts it.

## 3. Interface

Its face is [src/page-capture/index.ts](../../src/page-capture/index.ts):
`capture` from [capture.ts](../../src/page-capture/capture.ts),
`FindSeat` and `Seat` from [seat.ts](../../src/page-capture/seat.ts),
`scrub`, `Copy` and `Took` from
[scrub.ts](../../src/page-capture/scrub.ts), `fileOf` and
`CaptureFile` from [file.ts](../../src/page-capture/file.ts). `saved`
is in [e2e/page-capture/saved.ts](../../e2e/page-capture/saved.ts).

```ts
function capture(seat?: FindSeat): PagePart     // its line in shell's list of the page's parts: `capture()` until `screen` is on it
type FindSeat = (life: Life, styles: string) => Seat | undefined   // `styles`: the button's own, for a shadow root that is not this module's
type Seat = {
  place: HTMLElement                                  // the button goes in here
  say(tone: 'fault' | 'news', line: string): Stop     // shows a line, until the function it gives back is called or the life ends
  own(): readonly Element[]                           // what `scrub` leaves out
}

function scrub(root: Element, own?: readonly Element[]): Copy
type Copy = { lines: readonly string[]; took: Took }
type Took = { texts: number; addresses: number; scripts: number; pictures: number; ids: number; others: number; unread: number }

function fileOf(copy: Copy, made: Date, version: string): Result<CaptureFile, { kind: 'unclean' }>
type CaptureFile = { name: string; text: string }

// e2e/page-capture/saved.ts: for an end-to-end test that wants a saved copy.
function saved(page: Page): Promise<CaptureFile>   // presses Capture, and reads what Chrome saved
```

- `PagePart` is `shell`'s, `Life` and `Stop` are `lifecycle`'s,
  `Result` is `types`', `Page` is Playwright's. `capture()` is on
  the list in [content.ts](../../src/entrypoints/content.ts), the
  entry file of the page's script, which is `shell`'s face.
- `Seat` is the seam by which the button moves. Its three parts are
  what `screen`'s `fill`, `notice` and `own` give. The two modules
  do not import each other: the entry file, which imports both,
  joins them. The box is a `Seat` too, so there is one way through.
- `saved` finds the button by its word, in whichever seat it is.
- The file is its face too: `fake-from-capture` reads it by its
  top and its form. It gives out no event and sends no message.

## Presentation

Everything a person reads of this module, as the owner settled it
in the first open question.

| The box | Shows | Until |
|---|---|---|
| waits | the button: `Capture` | a real press |
| has made a copy | the button, and under it: `Copy made: whatnot-page-2026-12-22-184530.txt. Look for it in Chrome's downloads. Nothing was sent anywhere.` | ten seconds on, or the next press |
| has failed | the button, and under it: `No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere.` | the next press |

The file's name is `whatnot-page-2026-12-22-184530.txt`: the day
and the time of the press to the second, by the seller's own clock.
Its top, marks and all, with the numbers as the page gave them, and
the line `Not read` only where the number is not 0:

```
<!--
A copy of Whatnot's seller page: its structure, and nothing real.
Made by Whatnot-helper 0.1.0 on 2026-12-22 at 18:45, in your own
browser. It was sent nowhere.

Taken out before this file was written:
- Texts, 412: every name, message, price and title. Each now reads
  Text, Number, Money or Time, and a number of its own.
- Addresses, 38: a link now leads to https://example.invalid/
- Scripts, 12.
- Pictures and videos, 31: the place of each is kept, empty.
- Ids, 57: where the page points to one, a made-up id stands.
- Other names and values of Whatnot's own code, 2114: class names,
  styles and the like.
- Not read, 2: the inside of each frame and walled-off part.
-->
```

The box is small, sized in px (L12), with readable contrast and a
focus that shows (D18). The button's label is its word, and in the
box a line is said to a screen reader as a status. In another seat
the button and the words are the same, and the line shows where the
seat has it, the first as `news` and the second as a `fault`.

## 4. Acceptance

Lines 1 to 6 are proved by unit tests in `src/page-capture/`, in
jsdom, on pages the tests make, and so are line 10 and what line 9
leaves to a unit test. Lines 7 to 9 and 11 are proved by end-to-end tests
in `e2e/page-capture/`, on the built extension through `shell`'s
`loaded`, on the fake's live screen, to which a test adds what its
line needs. jsdom makes no real press and saves nothing (tried): the
button's unit test, with a faked clock, calls what a real press
calls. `e2e/page-capture/shots.spec.ts` saves a picture of the page
with the button in each of its three states. The
accessibility check measures no contrast outside the page's `body`
(tried), so for that rule alone the test moves the box there and
back. The end-to-end tests find the button and its
line by their words, and in lines 7 and 9 "the box" is whatever
element of the helper's holds them.

The tests hold as well once [screen](screen.md#4-acceptance) is on
the list of the page's parts (tried with a rough `screen` that hands
over its seat, and without it):

- Line 9's test of a move follows the fake's link by a script's
  press, as [shell's](shell.md#3-interface) do: `follow` in
  `e2e/page-capture/box.spec.ts`. The helper's screen lies over the
  link, and a mouse does not reach it.
- Line 7's test of what Whatnot's own world sees lets one thing by:
  each of the helper's own marks being set, once, where there was
  none. They are those that a copy leaves out: `shell`'s, and
  `page-video`'s with its `popover`. The helper sets them as it
  starts, whether anyone presses or not, and a slow start falls into
  the test. An element added, a mark changed or taken away, and all
  else is still counted (tried with each).

1. The copy holds no text that was on the page: no name, no message, no price, no title. With words on the page as text, in each label of the table and typed into a field, no word of them is in the lines. Each text and each label has a made-up text in its place, numbered from 1 in the page's order, of the kind that the table of kinds gives each of its examples. Two texts side by side in one element are two lines, and white space alone is none. Proved by a test of each, in `src/page-capture/words.test.ts`.
2. The copy holds no script, no address, no picture and no id from the page. With each of these on the page: a `script` with code and one with an address, an `on…` attribute, a `style` element and attribute, a comment, an address in a link, a picture, a form and a `data-` attribute, a drawn `svg`, a `data:` picture, an `id`, a class name, and what looks like an email address and like a token, as words and in an attribute: no word of any is in the lines. A link has `href="https://example.invalid/"`, and nothing else holds an address. Each picture of the table is there, with nothing inside. Proved by a test of each, in `src/page-capture/taken-out.test.ts`.
3. The copy shows the page's structure: its elements, their roles, its labels' places, and how they nest. Read back as XML, the lines give the page's own tree: each element by its name, in its order and at its depth, less what the table leaves out, and a `div` that the page has inside a `p` is inside it. An attribute that is kept as it is has the words of its list and no other: `role="img banana button"` gives `role="img button"`. A flag is there with no value, `tabindex="-1"` is kept, and `colspan="1e9"` is left out. Each label's attribute is at its place. A `label`'s `for` and an `aria-labelledby` find, by made-up ids, the copies of what they found on the page; a pointer that found nothing is left out, and so is an `id` that nothing points to. Proved by a test of each, in `src/page-capture/structure.test.ts`.
4. Nothing that the page wrote reaches a copy but the names of its elements. Two pages of one structure, whose texts keep their kinds while every word, value, class name, id and comment differs, give the same lines and counts. An attribute on no list is left out, whatever its name; an element's name that is not plain, and each of `script-x` and `sk-live-chat-message-row`, is `unknown`; every character of the lines is ASCII. Proved by a test of each, in `src/page-capture/nothing-written.test.ts`.
5. `scrub` reads the page and changes nothing: after it the page is as before, element for element, and an observer saw no change. The elements it is given and the helper's marks, `shell`'s and one on a `video` with its `popover`, are left out and not counted; a `popover` on a `video` with no mark is counted. An open shadow root and an `iframe` are counted, and nothing inside them is in the lines. On a page the test makes, each of the seven counts is what the page holds. Proved by a test of each, in `src/page-capture/reads-only.test.ts`.
6. The owner can see the file is clean: it opens as plain text, and says at its top what was taken out. `fileOf` gives the name as Presentation has it, from the time it is given, and a text that begins with Presentation's top, mark for mark and word for word, with the copy's counts, the day, the time and the version, and with `Not read` only where its number is not 0. The copy's lines follow, and a new line ends the text. A copy whose lines hold `<script`, an address other than the made-up one, what looks like an email address, a run of 40 letters and digits, or `sk-` with 16 more gives `unclean`. Proved by a test of each, in `src/page-capture/file.test.ts`.
7. One press saves one file to the seller's computer, and nothing is sent anywhere. On the fake's live screen a press of `Capture` gives one download, named as Presentation has it, and the line that names it. From the press to the saved file the browser makes no request, counted by the test, and the fake's `refused` stays empty. Whatnot's own world sees the press on the box and nothing else: no element added, no other click, no error. Enter and Space on the button save a file each, and three presses save three. A press that the page's own script makes saves nothing. Proved by a test of each, in `e2e/page-capture/press.spec.ts`.
8. The saved copy of the fake's show holds nothing of the show. With the standard show at 0:40, under the file's top: no `who`, no `text`, no item, no title and no seller's name of `standard`, and neither of `planted`. `cleanCapture`, the project's own check, finds nothing in the file. Read back as XML it has one `video` and no element of the helper's. With a form added whose fields are named `attributes`, `childNodes`, `localName` and `id`, which Chromium lets stand in for the form's own and jsdom does not (tried), and a `label` that points to one: the copy has the form, its four fields, and the label with its pointer. Proved by a test of each, in `e2e/page-capture/nothing-real.spec.ts`.
9. The box says what happened, and leaves with the show's page. While it waits, the button is in the bottom left corner: whole within the left half and the lowest tenth of the window. It is reached by Tab, and the accessibility check finds nothing in the box (D18). Where the page throws the box out, as Whatnot's did at the owner's first try once its products had loaded, it is back within a second, and a press saves a copy. After a move to the other screen no element of the helper's is in the page, and back on the live screen there is one `Capture` button. The line after a copy goes after ten seconds, and at the next press: by a unit test. When the making throws, as when the test takes the blob away from the script's own world: the fault's line shows until the next press, nothing is saved, the error reaches the `error` event of the script's own world, uncaught, and Whatnot's own world sees none. Where the answer is `unclean`, the same line shows and Chrome is handed nothing: by a unit test. Proved by a test of each, in `e2e/page-capture/box.spec.ts` and `src/page-capture/button.test.ts`.
10. The button stands where it is told to. Handed a seat that the test made, the part puts its button into the seat's place, and no box is in the page; `FindSeat` was called once, with the part's life and the button's styles. After a press the line of a copy was said once, as `news`, and is taken back after ten seconds or at the next press; a failure's was said as a `fault`, and is taken back at the next press. `scrub` is given what the seat's `own` gives at the press. With no way to a seat, and with one that gives none, the box stands, and shows the same lines under its button. When the life ends, the seat's place is empty again. Proved by a test of each, in `src/page-capture/button.test.ts`.
11. A menu open at a mouse's press is in the copy. On the fake's live screen the test opens a menu of its own by a script, so that the line can hold beneath the helper's screen too, once for each way of closing it: at the pointer's going down, heard first at the window by a listener set as the menu opened; and at the mouse's going down, heard at the document. After a press of `Capture` by mouse the menu is gone from the page, and the one file saved has it, with its lines. The file is named after the time the button went down. A button that goes down on `Capture` and up elsewhere saves nothing; after it, with a text added to the page, Enter on the button saves a copy that has that text. The right button and a script's own events save nothing. Lines 7 to 10 hold as before. Proved by a test of each, in `e2e/page-capture/menu.spec.ts`.

## 5. Decisions

Each was taken by a helper, and each can be undone later: at the
design on 2026-12-22 but for the last four, on 2026-12-23: those of
the button's seat and of the mouse's press each at a look, and those
of the counts and of the box's look at the build. What a
person reads, and where the button sits, is not among them: those
the owner settled, under Open questions.

| Decision | Why | What else was considered |
|---|---|---|
| A copy is put together from the helper's own lists: nothing the page wrote reaches it but the names of its elements. The finished text is checked once more. Taken, and kept, as the owner answered on 22 December 2026. | No builder has seen the page (L5), so a list of what to take out would miss what nobody thought of, and a file once in a public repository cannot be taken back (D3, D12). A slip in a list must stop here, not in public. | Taking out what is known to be real. Keeping class names and `data-` values: handy to find a part by, but they may hold an id, and change with Whatnot's releases (L1). |
| A made-up text says its kind and has a number of its own. Taken, and kept, as the owner answered on 22 December 2026. | A reader of the auction must tell the price from the time left, and a kind says nothing of a person. By its number the owner and a builder can name one text. | The same made-up text wherever the real one was the same: it would show the "joined" lines, and also who wrote how often. A letter for a letter: a name's length. |
| An id that something points to is replaced by a made-up one, and its pointers follow. Taken, and kept, as the owner answered on 22 December 2026. | Which label belongs to which control is structure (line 3). No id of the page's is kept (D12). | Dropping every id and pointer. |
| The file is plain text, named `.txt`, its markup well-formed as XML, one thing to a line. Taken, and kept, as the owner answered on 22 December 2026. | Line 6: opened by the owner it shows its top, where a browser would open an `.html` and hide it. Nothing in a text file can run. As XML it gives the page's tree exactly (tried), and two copies compare line by line. | `.html`. A format of the helper's own: a reader to write. |
| The file is handed to Chrome as a link to the browser's own memory, pressed outside the page, within the real press. Taken, and kept, as the owner answered on 22 December 2026. | No new permission (D14, L20) and no background part. Tried: one download, no request, and the page sees nothing of it. | Chrome's downloads: a permission, and a warning to every seller. The browser's save dialog: more presses (D1). The link put in the page: the page sees a second click (tried). |
| A page is copied whole, however long, but for its frames and shadow roots, which are counted. Taken, and kept, as the owner answered on 22 December 2026. | A reader needs the rare line too, as a sale's notice among the chat. The page stands still for 0.1 s at 15,000 elements, for a file of 0.6 MB, and for 0.4 s and 3.4 MB at 90,000 (tried). Whether Whatnot's page has a shadow root is not known: the first copy's count will say. | A long run of like lines cut short (`docs/QUEUE.md`). Reading open shadow roots now. |
| Until `screen` is built, the button is in a box of this module's own. Taken, and kept, as the owner answered on 22 December 2026. | Phase 1 has no screen, and phase 2 is built on the copies. | No button before phase 2. |
| Proved by unit tests and end to end, and the done-check runs both. `depends` gains `fake-whatnot`. Taken, and kept, as the owner answered on 22 December 2026. | A download, a real press and a form's stand-in fields are Chromium's alone (tried). | The unit tests alone, as the done-check stood. |
| The button takes its seat from outside. `screen` is not in `depends`, and no slice is added for the move. Taken, for review, on 2026-12-23. | `screen` stands on this module already, by way of `page-video` and `fake-from-capture`: naming it in `depends` closes a ring, in which the kit starts nothing (tried on its planner). Higher code hands in the place, as with `store`'s `shut` in [shell](shell.md#5-decisions). The move and the screen then land together, with no order to keep. | A slice of its own between `screen`'s 2 and 3, as `screen`'s design first had it: with no `depends` to hold it, the kit hands it out as phase 2 starts, before there is a place to fill (tried). `screen` drawing the button: this module's words in two places. |
| The counts take in what lies inside a part that is left out, by name alone, and a picture counts only where the copy has its place. Taken, for review, on 2026-12-23. | The file's top says what was taken out, and a drawing's inside was. A picture's line there says that its place is kept. | Counting a left-out part as one: the top would say less than was taken. |
| The button and its line are white on near black, 13 px, 12 px from the corner, over all of Whatnot's page, and a failure's line looks as a copy's does. Taken, for review, on 2026-12-23. | It reads on whatever lies under it, as no builder has seen the page. The words tell the two lines apart. | A red ground for a failure: it is `screen`'s notice that gives a fault its colour, and the box is there only until then. |
| By mouse the copy is made as the button goes down, heard first at the window, and saved at the click. Taken, for review, on 2026-12-23. | `page-run` needs a copy with a product's menu open. Tried on the built helper with 13 menus and forms, those of Radix and Headless UI among them: made at the click, four were in the copy open; made so, eleven. The button's own listener came too late for one that closes at the window. | A key for it: one to learn, which Whatnot's page hears too. A copy some seconds after the press: a new line to read. Saving at once: a press let go elsewhere saves a file. |

## 6. Map

- [PLAN.md, Decisions](../PLAN.md#decisions): D12 for what a copy
  is; D3, D14, D16, D18.
  [LESSONS.md, the lessons](../LESSONS.md#the-lessons): L1, L5, L12.
- [ARCHITECTURE.md, "The contract every module meets"](../ARCHITECTURE.md#the-contract-every-module-meets):
  how a failure is reported, and where a screen's pictures go.
- [tools/checks/rules.mjs](../../tools/checks/rules.mjs):
  `cleanCapture`, whose four patterns `fileOf` repeats. No file in
  `src/` may import it, and no `.ts` file can: an end-to-end test
  hands it the saved file in a `node` of its own (tried). The four
  are repeated in [clean.ts](../../src/page-capture/clean.ts), which
  `scrub` asks of each element's name.
- [box.ts](../../src/page-capture/box.ts): the module's own seat.
  [save.ts](../../src/page-capture/save.ts): how a file is handed
  to Chrome. [read.ts](../../src/page-capture/read.ts): the one file
  that reads the page's elements, by the page's classes.
- [lists.ts](../../src/page-capture/lists.ts): the closed lists, a
  row of the copy's table to each. A name or a word is added there.
- [shell.md](shell.md): the list of the page's parts, the mark,
  `loaded` and its `inScript`. [lifecycle.md](lifecycle.md): a
  life, `after`, `atEnd`. [types.md](types.md): a result.
  [fake-whatnot.md](fake-whatnot.md): what its page plants,
  `standard`, `planted`, `refused`.
- [screen.md](screen.md#3-interface): `fill`, `notice` and `own`,
  which a seat is made of. [page-video.md](page-video.md#2-behaviour):
  the mark and the `popover` it sets on the `video`.
- [page-run.md](page-run.md#3-interface): "What it asks of others",
  why a menu must be in a copy.
- [try-capture.md](try-capture.md) presses the button first, and
  [fake-from-capture.md](fake-from-capture.md) reads a copy first.
- [eslint.config.js](../../eslint.config.js): what a `page-*`
  module may name. [NISSE.md](../NISSE.md): `src/page-capture/**`
  is a sensitive path.
- The shelf holds nothing for this module.

## 7. Open questions

### Are these the right words for the Capture button? On it: "Capture". After a press, for ten seconds: "Copy made: whatnot-page-2026-12-22-184530.txt. Look for it in Chrome's downloads. Nothing was sent anywhere." When it fails: "No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere."

Decided: Yes, these words, by the owner, 22 December 2026.

The file is named as that line has it, after the day and the time
of the press. Its top, which says what was taken out, is under
"Presentation", word for word, and the answer covers it too.

- Yes, these words (recommended): they say plainly what happened
  and that nothing was sent, and the file's top lists in plain
  words what was taken out: so many texts, addresses, scripts,
  pictures and ids. That is how you see that a copy is clean.
- Yes, but one short line after a press: "Copy made." or "No copy
  made." and no more, which is less to read while live. The file's
  name and its top stay.
- Other words: answer in your own words, with the line and what it
  should say.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### In which corner of Whatnot's page should the small Capture button sit, until the helper has a screen of its own?

Decided: Bottom left, by the owner, 22 December 2026.

- Bottom left (recommended): the corner that web pages most often
  leave free. No builder has seen Whatnot's page, so only you can
  tell which corner has nothing of Whatnot's in it.
- Bottom right
- Top right
- Top left
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

### Once the helper has a screen of its own, should Capture sit in the bottom left corner's row of buttons, beside the button that switches screens, and its two messages show where the helper's other messages show? That is a band across the top of the helper's screen, with the video a little smaller for as long, and just above the corner's buttons on Whatnot's own screen. "Copy made: whatnot-page-2026-12-22-184530.txt. Look for it in Chrome's downloads. Nothing was sent anywhere." would show there on grey for ten seconds, and "No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere." on red until the next press. Until that screen is built, Capture stays in its own small box, bottom left, as you settled.

Decided: Yes, in the corner's row on both screens, with its messages
  where the helper's other messages show, by the owner, 23 December
  2026.

- Yes, in the corner's row on both screens, with its messages where the
  helper's other messages show (recommended): a copy at a given moment,
  as when an item has just sold, is one press away on either screen.
  Every button of the helper's is in one corner and every message in one
  spot, as the layout of the helper's screen has it, which its own
  question asks you about, and nothing lies over the video.
- On Whatnot's own screen alone, in the corner's row there, with its
  messages just above it: the helper's screen has one button fewer in
  mid-sale, and its video never changes size for a Capture. To make a
  copy you first press the button that goes to Whatnot's screen, so a
  copy takes two presses from the helper's screen.
- Somewhere else: answer in your own words with where the button and its
  two messages should be.
- Blocks the build: yes
- Can be undone: yes
- Decides: the owner

## 8. Built

Built on 2026-12-23, in four build slices after the design of
2026-12-22 and three looks at it. The last, `page-capture` 5, has a
menu that is open at a mouse's press in the copy, as `page-run` asked.
What they settled is in the sections above.
