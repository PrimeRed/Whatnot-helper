// The one place where a listener, an observer or a timer is set, so
// that each of them is removed again (L23). What a life is, and what
// ends it: docs/modules/lifecycle.md.
export type { Life, ListenOptions, Part, Stop } from './life';
export { start } from './start';
