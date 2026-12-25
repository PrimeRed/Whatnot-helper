// How the chat looks: docs/modules/quiet-chat.md, Presentation. The
// colours and the sizes are `screen`'s shared look. In px alone (L12).
export const STYLES = `
.chat-whole {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
  height: 40px;
  padding: 0 16px 0 0;
  background: var(--raised);
  white-space: nowrap;
}

.chat-label {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 0 0 16px;
  cursor: pointer;
}

/* A track with a knob: at the left and hollow while off, at the right
   and full while on. */
.chat-switch {
  appearance: none;
  flex: none;
  width: 40px;
  height: 22px;
  margin: 0;
  padding: 2px;
  border: 2px solid var(--quiet);
  border-radius: 11px;
  background: var(--ground);
  font: inherit;
  cursor: pointer;
}

.chat-switch::before {
  content: '';
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 7px;
  background: var(--quiet);
}

.chat-switch:checked {
  border-color: var(--text);
  background: var(--text);
}

.chat-switch:checked::before {
  margin-left: 18px;
  background: var(--ground);
}

/* Round it, since it is too small for a ring within. */
.chat-switch:focus-visible {
  outline-offset: 2px;
}

.chat-count,
.chat-dim {
  color: var(--quiet);
}

.chat-count {
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-off {
  flex: none;
  margin: 0;
  padding: 8px 16px;
  border-bottom: 1px solid var(--edge);
}

.chat-lines {
  flex: 1 1 0;
  position: relative;
  min-height: 0;
}

/* The module itself keeps the line in sight where it is (foot.ts): what
   Chrome does for that would be a scroll like the seller's. */
.chat-list {
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  overflow-anchor: none;
  overscroll-behavior: contain;
}

.chat-line {
  padding: 2px 16px;
  overflow-wrap: anywhere;
}

.chat-who {
  font-weight: 700;
}

.chat-jump {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  box-shadow: 0 2px 8px #000000;
}
`;
