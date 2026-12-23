// The closed lists that a copy is put together from. What each kind
// is for: the table under "The copy" in docs/modules/page-capture.md.
// A name or a word may be added to a list. What is on none is left out.
const words = (list: string): ReadonlySet<string> => new Set(list.split(' '));

/** Left out, with all inside. */
export const LEFT_OUT = words('script style link meta base noscript template');

/** HTML's own pictures: the element alone is kept. */
export const PICTURES = words('img canvas video');

/** What HTML never closes. */
export const NEVER_CLOSED = words('area base br col embed hr img input link meta param source track wbr');

const TRUE_FALSE = words('true false');
const THREE_WAYS = words('true false mixed');

/** Kept as it is: each attribute, with the words that it may keep. */
export const KEPT: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['role', words(
    'alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox '
    + 'complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid '
    + 'gridcell group heading img image insertion link list listbox listitem log main mark marquee math menu menubar '
    + 'menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar '
    + 'radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status '
    + 'strong subscript suggestion superscript switch tab table tablist tabpanel term text textbox time timer toolbar '
    + 'tooltip tree treegrid treeitem',
  )],
  ['type', words(
    'button checkbox color date datetime-local email file hidden image month number password radio range reset search '
    + 'submit tel text time url week',
  )],
  ['dir', words('ltr rtl auto')],
  // An empty one says `true`, as HTML has it.
  ['contenteditable', new Set(['', 'true', 'false', 'plaintext-only'])],
  ['aria-hidden', TRUE_FALSE],
  ['aria-expanded', TRUE_FALSE],
  ['aria-selected', TRUE_FALSE],
  ['aria-checked', THREE_WAYS],
  ['aria-pressed', THREE_WAYS],
  ['aria-disabled', TRUE_FALSE],
  ['aria-busy', TRUE_FALSE],
  ['aria-modal', TRUE_FALSE],
  ['aria-atomic', TRUE_FALSE],
  ['aria-live', words('off polite assertive')],
  ['aria-haspopup', words('true false menu listbox tree grid dialog')],
  ['aria-current', words('page step location date time true false')],
  ['aria-orientation', words('horizontal vertical')],
]);

/** There or not: kept with no value. */
export const FLAGS = words('hidden disabled checked selected readonly required multiple open inert');

/** A whole number of three digits at most. */
export const SMALL_NUMBERS = words('tabindex aria-level colspan rowspan');

/** What a person reads or hears: a made-up text goes in. */
export const LABELS = words(
  'aria-label aria-description aria-placeholder aria-roledescription aria-valuetext aria-valuenow aria-valuemin '
  + 'aria-valuemax alt title placeholder value label',
);

/** Points to one element, by its id. */
export const POINTS_TO_ONE = words('for list form aria-activedescendant');

/** Points to some, by their ids with white space between. */
export const POINTS_TO_SOME = words(
  'headers aria-labelledby aria-describedby aria-controls aria-owns aria-details aria-errormessage',
);

/** What holds an address. */
export const ADDRESSES = words('href xlink:href src srcset action formaction poster');

/** Where every link of a copy leads. */
export const MADE_UP_ADDRESS = 'https://example.invalid/';
