# Voucher Entry Keyboard Navigation (batch voucher)

Built out 2026-07-30 for the batch voucher entry table so a whole row can be
filled without touching the mouse. Read alongside
[[batch-voucher-drcr-redesign]] (row/Dr-Cr layout, `+`/`-` buttons) and
[[playwright-visual-debug-setup]] (how each behaviour here was verified).

## Files
- `src/accounting/utils/focusUtils.js` — **new**, shared focus helpers
- `src/accounting/components/GLmodule/Helpers365/OverlayContainer.jsx` — the Account Details portal
- `src/accounting/components/GLmodule/Helpers365/OverlayInput.jsx` — the cell that anchors it
- `src/accounting/components/GLmodule/Voucher365.jsx` — row table, `+`/`-`, Dr/Cr autofill
- `src/accounting/components/GLmodule/MultiVoucher365.jsx` — `blockImplicitSubmit`
- `src/accounting/components/common/CommonInputFields.jsx` — `AutoComplete` arrow-key nav
- `src/accounting/components/common/CommonModal.jsx` — opt-in `closeOnEscape`
- `src/accounting/components/GLmodule/Helpers365/__common_styles_365.css` — focus rings

## Intended row flow
Click row 1 / Account Details → portal opens, focus lands inside it → Tab cycles
**within** the portal → **Enter** commits (same as the ✓ button) and moves to
Descriptions → Dr → Cr → 2nd (offset) portal, same behaviour → offset
Descriptions → Budget → Reference → (Ex. Tax) → Attachment → `-` → `+` →
**Enter** appends a row and focus jumps into the new row.

## `focusUtils.js`
```js
TABBABLE_SELECTOR                       // a[href], button/input/select/textarea :not([disabled]), [tabindex]:not([tabindex="-1"])
getTabbables(root)                      // + filters offsetParent!==null, aria-hidden, getClientRects().length>0
focusCycle(items, fromIndex, direction) // wraps both ends, VERIFIES each landing
focusNextAfter(node)                    // next tabbable in node's own focus scope
```

**`getClientRects().length > 0` is load-bearing.** react-select renders a proxy
`<input class="select__input">` that matches `input:not([disabled])` but can
never actually hold focus. Leaving it in the list made it look like the *last*
tabbable, so a first/last boundary check never matched the real last field and
the browser's default Tab escaped the portal to `<body>` on the very first
press. This is not findable by reading the code — it took a real browser walk.

**`focusCycle` drives the cycle explicitly** (always `preventDefault()`, then
focus the computed next item and confirm `document.activeElement` actually
moved) rather than only intercepting the edges. An unfocusable element in the
middle of the list therefore can't leak focus out.

**`focusNextAfter` resolves scope from the node** (`focusScopeFor`):
- node inside `#root` → scope `#root` → "next cell in the row"
- node inside a body-level portal → scope that portal → "next field in the popup"

Scoping only to `#root` (the first attempt) made it a **silent no-op** for
anything rendered in a portal — `indexOf(node)` returned `-1` — so the
autocomplete's focus advance never fired inside the details popup.

## OverlayContainer (the portal)
Portals to `document.body`, i.e. a DOM sibling **after** `#root`, so Tab can
never reach into it from the anchor cell. Hence:

- **Autofocus on open**, scoped to `bodyRef` (the field grid) so it targets the
  first real input rather than the ✓ button that precedes it in header DOM
  order. Keyed on `rect` (first render returns `null` before rect is known) and
  latched with `hasAutoFocusedRef` — **`rect` is also refreshed on every
  scroll/resize**, so without the latch scrolling the accordion keeps yanking
  focus back into the popup mid-typing.
- **Tab traps inside.** You leave deliberately: Enter (save) or Escape (cancel).
- `export const CLOSE_REASON = { CONFIRM, ESCAPE }` — `onClose(reason)` lets the
  caller decide where focus goes. Existing `onClose={() => …}` callers ignore
  the arg, so it stayed backward compatible.

### The `.select__menu` bypass applies to Enter AND Escape
```js
if (document.querySelector('.select__menu')) return;   // FIRST thing in handleKeyDown
```
A react-select field inside the popup (S / C / E) owns both keys while its own
menu is open. Guarding only Enter (the first attempt) left a bug where **one
Escape closed the react-select menu *and* the whole popup at once** — it should
back out one level at a time. Also bypass Enter for `TEXTAREA` (newline).

## OverlayInput
- `inputRef` prop bridges the internal textarea ref out, so a parent can move
  focus into the cell. Destructured so it never leaks into `...props`.
- **`suppressOpenOnFocusRef` prevents a reopen loop.** `onFocus` *toggles* on
  `isActive`, and `isActive` is already `false` by the time focus returns after
  a close — so handing focus back to the anchor would read as "open" and
  instantly reopen. The latch is also cleared on a `setTimeout(0)`, because
  `focus()` on an already-focused element fires **no** focus event, so nothing
  would consume the flag and the user's next genuine click would be swallowed.
- Focus routing by reason: `CONFIRM` → `focusNextAfter` (Descriptions);
  `ESCAPE` → back to the cell. Clicking ✓ used to drop focus to `<body>`.

## AutoComplete (`type: 'autocomplete'`) keyboard nav
Its option list was **click-only** — openable and readable but unusable from the
keyboard, and Enter fell through to the enclosing `<form>` (submitting it).
Now: ↓/↑ move a highlight (wrapping, re-opening a closed list), Enter selects,
Escape closes, Tab closes and moves on. Standard combobox pattern — focus stays
in the input with `aria-activedescendant`, rather than moving DOM focus onto
rows. Highlight is `scrollIntoView({block:'nearest'})`'d and synced on hover.
Enter is only claimed when a row is actually highlighted (`highlightedIndex >= 0`).

### `advanceFocusOnSelect` is opt-in — and must `await` the handler

> **DORMANT for the voucher popup as of 2026-08-22.** Account Number switched
> from `type: 'autocomplete'` to `'searchableDropdown'` (see
> [[batch-voucher-drcr-redesign]]), and it was the popup's **only** autocomplete
> — the `descriptionFields` ones are commented out. So
> `OverlayContainer`'s `f?.type === 'autocomplete'` branch, and this whole
> focus-advance path with it, is now unreachable from the voucher popup.
> **Consequence: picking an account no longer advances focus to the next field**
> — `AccReactSelectInputController` has no equivalent of
> `advanceFocusOnSelect`. Everything below still describes `AutoComplete`
> correctly for its other ~20 consumers, and is the reference if the advance is
> ever reimplemented for react-select (note the `await` reasoning transfers: the
> S / C / E enable still happens after `await getBudget(...)`).

`AutoComplete` backs ~21 screens, so auto-advancing focus is off by default and
enabled only for autocompletes inside `OverlayContainer` (the voucher popup).

The **`await` is the subtle part**:
```js
try { await pendingSelection; } catch { /* handler owns its errors */ }
requestAnimationFrame(() => focusNextAfter(inputRef.current));
```
In the voucher popup `getSelectedValue` is `handleCOA_detail`, which only
enables the S / C / E field **after `await getBudget(...)`** — a network round
trip — sets the recon-GL dropdown URL. Advancing synchronously looked past a
field that was still `disabled` at that instant, so focus skipped S / C / E and
landed on the first dynamic dimension even though a recon GL had just been
chosen. Verified both branches: a recon-linked account waits and lands on
S / C / E; a **non-recon** account (where it never enables) does *not* get stuck
and advances past it.

## Dr/Cr balancing autofill on `+ Row`
A voucher must balance, so `+` seeds the amount that closes the gap and focuses
it (text pre-selected, so typing overwrites and Tab accepts):

```
diff = totalDr - totalCr          // via the pre-existing remainingAmounts()
diff > 0 -> new row: focus Cr, prefill  diff
diff < 0 -> new row: focus Dr, prefill |diff|
diff = 0 -> nothing to suggest -> fall back to Account Details
```

### `suggestedSide` — why a row field, not component state
`singleTransaction.suggestedSide: 'dr' | 'cr' | null` marks a seeded amount as a
*suggestion the user has not committed to*. It must relax the Dr-XOR-Cr rule,
otherwise the prefill would immediately disable the opposite side and there'd
be no way to override it:
```js
drDisabled = !rowExempt && suggestedSide !== 'cr' && crAmount > 0
crDisabled = !rowExempt && suggestedSide !== 'dr' && drAmount > 0
```
`handleDrCrInput` clears the flag on **any** typing into either amount, so the
suggestion is promoted to a real value (or discarded if the user chose the other
side, whose existing clear-the-other-side logic then wipes it).

Stored as an RHF **row field** rather than index-keyed component state so it
travels with the field-array item when `remove()` re-indexes rows. Safe from the
payload: `mapTransactionsForApi` whitelists fields by destructuring, so anything
not named there is dropped. Added to `ROW_SHARED_FIELD_KEYS` so `clearSideFields`
can't sweep it as a side effect.

## Other pieces
- **`blockImplicitSubmit`** on `MultiVoucher365`'s `<form onKeyDown>`: Enter in
  any text/number cell would otherwise submit **every voucher in the batch**.
  Passes through `TEXTAREA` (newline) and `BUTTON` (so the real Submit still
  works). Anything owning Enter itself already `stopPropagation`s.
- **`-` and `+` use `aria-disabled`, not `disabled`.** A truly disabled button
  drops out of tab order, which would change *where Tab lands* depending on
  state; these stay reachable with a visible ring but inert. (Playwright's
  actionability check treats `aria-disabled` as disabled and refuses
  `page.click()` — dispatch `el.click()` to test inertness.)
- **`CommonModal` gained `closeOnEscape = false`** (opt-in). Default preserves
  the old hard-coded `keyboard={false}`; only `RowAttachmentModal` opts in, so
  the other ~53 consumers are untouched. `backdrop="static"` kept, so a stray
  outside click still can't discard a row's files.
- **`shouldValidate: true`** on both `chartofAccountId` setValue calls
  (`handleCOA_detail`, `handleCOAfromSearchModal`). The form sets no
  `mode`/`reValidateMode`, so RHF defaults to `mode: 'onSubmit'`; a bare
  `setValue` does **not** re-run validation, so the "Chart of Account is
  required" error stayed on screen until the next submit instead of clearing
  the moment an account was picked.

## Focus rings: `* { outline: none }` has to be beaten with `!important`
Focus was invisible on the Ex. Tax checkbox, Attachment, `-` and `+` because two
very broad rules strip rings app-wide:
- `* { outline: none }` — `src/scss/base/_reset.scss`
- `.btn:hover/:focus { outline: 0 !important }` — `src/scss/components/ui/_ui-button.scss`

So the overrides in `__common_styles_365.css` need `!important` too, use
`:focus-visible` (mouse clicks draw nothing), and are scoped to
`.multi-voucher-container` / `.custom-overlay-card`. `.voucher-focusable` covers
controls that keep their ring while `aria-disabled`.

**Widened 2026-07-30 from `.custom-table-wrapper` to `.multi-voucher-container`.**
The original scope was the row table only, so every control *outside* it had no
focus feedback at all — most visibly "Include Cheque Information" and the header
"Exclude Tax" checkbox, which live in `VoucherAccordionItem`, not the table.
Tabbing out of Particular read as focus vanishing. `.custom-table-wrapper` is
only ever rendered inside `.multi-voucher-container` (`Voucher365.jsx` is its
sole consumer), so nothing lost coverage.

## react-select option highlight (light mode was invisible)
`.select__option--is-focused` used `var(--rgba-primary-1)` — a ~10% tint of
`--primary`, which is a light gray (`#c2c5cc`) since the rebrand, so it was
effectively white-on-white. Now solid `var(--primary)` + `var(--on-primary)`
text (contrast 8.93), matching the AutoComplete list's own
`.list-group-item.active` highlight; `--is-selected` keeps the same background
but adds `font-weight: 600`, since react-select puts **both** classes on the
same element when the current value is also the highlighted row.

**Dark mode needed a matching `!important`.** `_form-react-select.scss`'s dark
`color: $white` was non-important, and an `!important` declaration beats a
non-important one *regardless of specificity* — so the new light-mode
`color: var(--on-primary) !important` would have put dark text on dark
backgrounds. With both important, the dark rule's higher specificity wins.

## Browser support audit (2026-07-30)

Audited every platform API this feature depends on. **Nothing here is a
compatibility risk on current Chrome / Edge / Firefox / Safari** — the newest
thing in the whole implementation is `:focus-visible` (2020–2022). Recording the
inventory so a future "does this work in X?" question doesn't need re-deriving.

| Used by | API | Baseline |
|---|---|---|
| `focusUtils.js` | `querySelectorAll`, `offsetParent`, `getClientRects()`, `document.activeElement`, `HTMLElement.focus()`, `Node.contains`, `parentElement` | universal |
| `OverlayContainer`, `CommonInputFields` | `KeyboardEvent.key` (`'Escape'`/`'Tab'`/`'Enter'`/`'ArrowUp'`/`'ArrowDown'`) | Chrome 51, FF 23, Safari 10.1 |
| `OverlayContainer`, `AutoComplete` | `addEventListener(..., true)` capture phase, `{ passive: true }` | Chrome 51, FF 49, Safari 10 |
| `AutoComplete` | `scrollIntoView({ block: 'nearest' })` | Chrome 61, FF 36, Safari 14 |
| `AutoComplete` | `requestAnimationFrame` | universal |
| `AutoComplete`, `Voucher365` | `aria-activedescendant`, `aria-disabled` | universal (ARIA 1.0) |
| focus rings | CSS `:focus-visible` | Chrome 86, FF 85, **Safari 15.4** (Mar 2022) |

No `Element.checkVisibility()`, no `:has()`, no `inert`, no
`focus({ preventScroll })`, no `AbortSignal` — i.e. none of the genuinely recent
APIs that would have needed a floor check.

### Two behavioural caveats — not support gaps, but they differ by browser

1. **macOS Safari (and Firefox on macOS) exclude buttons from *native* Tab order
   by default.** This is the macOS "keyboard navigation" system preference, not a
   bug. It affects the row stops that are real `<button>`s — Attachment, `-`,
   `+` — which native Tab would skip; text inputs, textareas and checkboxes are
   unaffected. Everything this feature drives **programmatically** (`focusCycle`,
   `focusNextAfter`, the `+`-refocus effect, autofocus into the popup) calls
   `.focus()` directly and is therefore immune. Moot for a Windows Chrome/Edge
   user base; if a macOS Safari user reports "Tab skips the attachment icon",
   this is why — don't go looking for a bug in `getTabbables`.
2. **`offsetParent` is `null` for a `position: fixed` element** in Chrome and
   Firefox, so `getTabbables`' visibility filter would wrongly drop any tabbable
   that is *itself* fixed. Currently safe: the only fixed elements here are the
   popup wrapper and the collapsed-sidebar flyout, and a container passed as
   `root` is never in its own `querySelectorAll` result. **Adding a
   `position: fixed` focusable control inside one of these popups would silently
   make it unreachable** — use `getClientRects().length` alone in that case.

### What was actually run vs. reasoned
Live-verified in Chromium 1228 only (the sole browser in this sandbox's
Playwright cache — no WebKit/Firefox builds available, see
[[playwright-visual-debug-setup]]). Firefox/Safari conclusions above are from the
API support matrix, not execution. If a real cross-browser pass is ever needed,
that's a `playwright install webkit firefox` on a machine with network + deps.


## "Extra Tab before the Cheque Information accordion" (diagnosed 2026-08-02)

Not the accordion's fault. The **Particular field's drag-resize handle** is a
tab stop: `VoucherAccordionItem.jsx` renders a `role="separator"` div with
`tabIndex={0}` absolutely positioned on the textarea's right edge, and it sits
between Particular and the cheque section in DOM order:

```
Voucher Type -> Particular -> [resize handle]  <- the extra Tab
             -> Cheque Information header
```

The `tabIndex={0}` is deliberate (WAI-ARIA window-splitter; it's what makes
`handleParticularResizeKeyDown`'s ArrowLeft/Right resize reachable) — see
[[voucher-particular-field-resize]]. It just predates the keyboard-entry work.
Nothing else between those points is focusable: the rate fields are commented
out, and the `isRateModified` info icon is a bare SVG in an `OverlayTrigger`.

Options given to the user, **none applied yet**: keep `tabIndex={0}`;
`tabIndex={-1}` (recommended — out of the Tab sequence, mouse drag unchanged,
arrow-key resize still works after a click focuses it); or drop the tabIndex and
the `onKeyDown` for mouse-only resize. Whatever is chosen must go in **both**
`VoucherAccordionItem.jsx` and single voucher's `VoucherHeaderForm.jsx`, which
hold separate copies of the handle.

### Tab order now that the rate fields are back (2026-08-13)
The rate block is live again, but dynamic — see [[voucher-reporting-currency-rates]].
Net effect on tab order is smaller than the old fixed three-field version: Rate
Type only renders when the company has IATA rates, the branch's own reference
field is `disabled` (never a stop), and a company whose only reporting currency
is its branch's renders **no** rate inputs at all. So it is +1 stop per extra
reporting currency, +1 more if Rate Type is offered.

`focusUtils` needed no change — `getTabbables` queries live DOM on every call and
`focusNextAfter` uses `indexOf` on that fresh list, so a variable number of rate
inputs is already handled. The one thing that must stay deliberate is **render
order**, since tab order is DOM order.

The `tabIndex={-1}`-on-rate-inputs idea from the earlier plan was **not**
applied — the inputs are genuinely editable now, so keeping them in the tab
sequence is correct.
