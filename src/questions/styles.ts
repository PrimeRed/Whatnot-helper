// How the questions look: docs/modules/questions.md, Presentation. The
// colours and the sizes are `screen`'s shared look. In px alone (L12).
export const STYLES = `
.questions-whole {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.questions-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
  height: 40px;
  padding: 0 0 0 16px;
  background: var(--raised);
  white-space: nowrap;
}

.questions-name {
  font-weight: 700;
}

.questions-count,
.questions-empty {
  color: var(--quiet);
}

.questions-undo {
  margin-left: auto;
}

.questions-off {
  flex: none;
  margin: 0;
  padding: 8px 16px;
  border-bottom: 1px solid var(--edge);
}

.questions-list {
  flex: 1 1 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.questions-row {
  display: flex;
  align-items: flex-start;
}

.questions-tick {
  flex: none;
  width: 40px;
  height: 40px;
  padding: 0;
}

/* Three lines at most, the last with a sign where it is cut. The room
   round it is a margin: in a padding the fourth line would show. */
.questions-words {
  flex: 1 1 0;
  min-width: 0;
  margin: 8px 16px 8px 12px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.questions-who {
  font-weight: 700;
}

.questions-empty {
  padding: 8px 16px;
}
`;
