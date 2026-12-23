// The extension itself: what starts the other parts, and does nothing
// else. The lists of what is started are in src/entrypoints/. What
// each does and why: docs/modules/shell.md.
export { startBackground } from './background';
export { type PagePart, startPage } from './page';
export { sellerPage, showOf } from './seller-page';
