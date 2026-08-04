// Shared focus helpers for the voucher entry table's keyboard navigation.
//
// Lives in its own module (rather than inside OverlayInput/OverlayContainer)
// because both of those need it and OverlayInput already imports
// OverlayContainer - putting it in either would create a circular import.

export const TABBABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

/**
 * Tabbable descendants of `root`, in DOM (= tab) order, excluding anything
 * not currently rendered. `offsetParent === null` is the cheap visibility
 * test; it's deliberately not applied to `<fixed>` positioned nodes' children
 * beyond that, which is fine here - these popups are always on-screen when
 * this runs.
 */
export const getTabbables = (root) => {
  if (!root) return [];
  return Array.from(root.querySelectorAll(TABBABLE_SELECTOR)).filter(
    (el) =>
      el.offsetParent !== null &&
      el.getAttribute('aria-hidden') !== 'true' &&
      // Drops zero-size controls the browser refuses to focus - notably
      // react-select's hidden proxy input, which matches `input:not([disabled])`
      // but can never actually hold focus. Leaving it in made it look like the
      // last tabbable in a container, so boundary checks against it silently
      // failed and Tab escaped.
      el.getClientRects().length > 0
  );
};

/**
 * Moves focus to the next/previous entry in `items`, wrapping at both ends, and
 * verifies the move actually took effect - skipping anything that silently
 * refuses focus. Returns true once focus lands somewhere.
 *
 * Driving the cycle explicitly (rather than letting the browser's default Tab
 * run and only intercepting the edges) is what makes a trap reliable: an
 * unfocusable element in the middle of the list can't leak focus out any more.
 */
export const focusCycle = (items, fromIndex, direction) => {
  const count = items.length;
  if (!count) return false;
  const start = Math.max(fromIndex, 0);
  for (let step = 1; step <= count; step++) {
    const next = items[(((start + direction * step) % count) + count) % count];
    next?.focus();
    if (next && document.activeElement === next) return true;
  }
  return false;
};

/**
 * The subtree that `node`'s tab order should be measured within.
 *
 * A document-wide query is wrong here, because components portal into
 * `document.body` - i.e. DOM siblings AFTER `#root` - which would put a popup's
 * fields at the very end of tab order instead of alongside the cell they belong
 * to. So:
 *  - node inside `#root`     -> scope to `#root`  ("next cell in the row")
 *  - node inside a portal    -> scope to that portal ("next field in the popup")
 * Without the portal branch, `focusNextAfter` silently no-ops for anything
 * rendered in a portal, because the node isn't in the `#root` list at all.
 */
const focusScopeFor = (node) => {
  const root = document.getElementById('root') || document.body;
  if (!node || root.contains(node)) return root;
  let el = node;
  while (el.parentElement && el.parentElement !== document.body) {
    el = el.parentElement;
  }
  return el || root;
};

/**
 * Moves focus to whatever would normally come after `node` in tab order,
 * within `node`'s own focus scope (see focusScopeFor).
 *
 * @returns {boolean} true if focus was moved.
 */
export const focusNextAfter = (node) => {
  if (!node) return false;
  const items = getTabbables(focusScopeFor(node));
  const index = items.indexOf(node);
  if (index === -1) return false;
  // Skip anything that refuses focus (e.g. react-select's proxy input).
  for (let i = index + 1; i < items.length; i++) {
    items[i].focus();
    if (document.activeElement === items[i]) return true;
  }
  return false;
};

/**
 * `onKeyDown` guard for a voucher <form>: stops Enter in a data-entry cell from
 * implicitly submitting the whole form (every voucher in the batch, in the
 * batch case). Attach to the <form>, not to individual inputs.
 *
 * Passes through for TEXTAREA (Enter is a newline) and BUTTON (so the real
 * Submit button, and the row +/- buttons, still activate on Enter). Anything
 * that owns Enter for itself - the account-details popup, the autocomplete
 * list - already calls stopPropagation before this sees the event.
 */
export const blockImplicitSubmit = (event) => {
  if (event.key !== 'Enter') return;
  const tag = event.target?.tagName;
  if (tag === 'TEXTAREA' || tag === 'BUTTON') return;
  event.preventDefault();
};
