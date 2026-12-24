// How the helper's screen looks and lies: docs/modules/screen.md, "The
// layout" and Presentation. In px alone (L12). What is marked important
// on the host wins over any style of Whatnot's page.
export const STYLES = `
:host {
  all: initial !important;
  direction: ltr !important;
  display: block !important;
}

/* The shared look. A feature's own styles may use each of these. */
dialog,
.corner {
  --ground: #14171c;
  --area: #1c2027;
  --raised: #262b34;
  --edge: #3b424e;
  --text: #f2f4f7;
  --quiet: #b4bcc8;
  --button: #343b47;
  --fault: #9b1c1c;
  --news: #40444b;
  --ring: #ffd54a;
  --ring-wide: 3px;
  --gap: 8px;
  --corner: 6px;
  --text-size: 16px;
  --line: 24px;
  color: var(--text);
  font: var(--text-size)/var(--line) system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

button {
  min-height: 40px;
  margin: 0;
  padding: 0 12px;
  border: 1px solid var(--edge);
  border-radius: var(--corner);
  background: var(--button);
  color: var(--text);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

/* Within the control's own edge, where no area can cut it off. */
:focus-visible {
  outline: var(--ring-wide) solid var(--ring);
  outline-offset: calc(-1 * var(--ring-wide));
}

dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--ground);
}

dialog:focus-visible {
  outline: none;
}

/* Over the whole of Whatnot's own screen, which it lets every press
   through to but those on the notice and the box at its foot. */
.corner {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  container-type: size;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  pointer-events: none;
}

.corner:empty {
  display: none;
}

.corner > * {
  pointer-events: auto;
}

.corner .notice {
  max-width: min(480px, 100%);
}

.corner .swap {
  display: none;
}

/* The least that everything fits in. In a smaller window it scrolls. */
.sheet {
  display: flex;
  flex-direction: column;
  min-width: 900px;
  min-height: 480px;
  height: 100%;
}

.notice {
  flex: none;
  max-height: calc(100vh / 3);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.notice p {
  margin: 0;
  padding: 8px 16px;
  overflow-wrap: anywhere;
}

.notice .fault {
  background: var(--fault);
}

.notice .news {
  background: var(--news);
}

/* All under the notice. The areas go by its size, so that the video's
   place is as high as it and 9 to 16. */
.rest {
  flex: 1 1 0;
  min-height: 0;
  container-type: size;
}

/* In a window higher than it is wide the sides keep the least they
   have in any other, and the picture has room above it and below.
   Wherever the seller drags the video, neither side gets narrower than
   the least, or than half of what there is. */
.areas {
  --video: min(56.25cqh, 100cqw - 630px);
  --free: calc(100cqw - var(--video));
  --least: min(360px, var(--free) / 2);
  --actions: clamp(var(--least), var(--free) * var(--share), var(--free) - var(--least));
  display: grid;
  height: 100%;
  grid-template-rows: minmax(0, 1fr) auto;
}

.areas[data-actions='left'] {
  grid-template-columns: var(--actions) var(--video) minmax(0, 1fr);
  grid-template-areas: 'actions video chat' 'box video chat';
}

.areas[data-actions='right'] {
  grid-template-columns: minmax(0, 1fr) var(--video) var(--actions);
  grid-template-areas: 'chat video actions' 'box video actions';
}

.video {
  grid-area: video;
  background: #000000;
  /* Over the sides, for the ring. */
  position: relative;
  z-index: 1;
}

/* The picture lies over it, and lets every press through to it. */
.handle {
  height: 100%;
  cursor: grab;
  touch-action: none;
}

/* On the sides' edges, since the picture hides all within the place.
   The outline shows where the seller's own colours leave no shadow. */
.handle:focus-visible {
  outline-color: transparent;
  box-shadow: calc(-1 * var(--ring-wide)) 0 var(--ring), var(--ring-wide) 0 var(--ring);
}

/* Wherever the mouse is, once the video has stopped at the least. */
.areas[data-dragged],
.areas[data-dragged] * {
  cursor: grabbing;
}

.side {
  min-width: 0;
  min-height: 0;
  background: var(--area);
}

[data-place] {
  min-width: 0;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}

[data-place]:empty {
  display: none;
}

/* What is on sale across the top, and the host's strip along the foot.
   Between them the half nearest the video is for the biggest. */
.actions {
  grid-area: actions;
  display: grid;
  grid-template-rows: 120px minmax(0, 1fr) 72px;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

[data-actions='left'] .actions {
  grid-template-areas: 'status status' 'more run' 'strip strip';
}

[data-actions='right'] .actions {
  grid-template-areas: 'status status' 'run more' 'strip strip';
}

.status {
  grid-area: status;
  background: var(--raised);
}

.status [data-place] {
  height: 100%;
}

[data-place='run'] {
  grid-area: run;
}

/* A place that grows beside the chat takes its room from the chat
   alone, down to its head and two lines. */
.chat {
  grid-area: chat;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.chat > * {
  flex: none;
}

[data-place='chat'] {
  flex: 1 1 0;
  min-height: 88px;
}

[data-place='questions'] {
  height: calc(100% / 3);
  margin-top: auto;
}

/* What does not fit beside the first goes to a row above, so that the
   first is always at the very corner. */
.box {
  grid-area: box;
  flex: none;
  padding: var(--gap);
  min-width: 0;
  background: var(--raised);
}

/* As wide as the side that is on the left while the notice has no line,
   and so the rows break alike on both screens and whatever it shows. */
.row {
  --wide: max(900px, 100cqw);
  --high: max(480px, 100vh);
  --free: calc(var(--wide) - min(0.5625 * var(--high), var(--wide) - 630px));
  --least: min(360px, var(--free) / 2);
  --side: clamp(var(--least), var(--free) * var(--left, 0.5), var(--free) - var(--least));
  display: flex;
  flex-wrap: wrap-reverse;
  gap: var(--gap);
  max-width: calc(var(--side) - 2 * var(--gap));
}

.row [data-place] {
  flex: none;
  display: flex;
  gap: var(--gap);
  overflow: visible;
}

.row [data-place]:empty {
  display: none;
}

/* As wide as the longer of its two words, so that it is in one spot on
   both screens. */
.turn::after {
  content: attr(data-other);
  display: block;
  height: 0;
  overflow: hidden;
  visibility: hidden;
}
`;
