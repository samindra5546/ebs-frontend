# Batch Voucher Dr/Cr Redesign (Voucher365.jsx)

> **Keyboard navigation**: the `+`/`-` buttons, the Account Details popup's
> focus behaviour, and Dr/Cr balancing autofill are all covered in
> [[voucher-keyboard-navigation]] — read that before touching focus, Tab/Enter/
> Escape handling, or the `suggestedSide` row field.

> **Attachment system superseded**: the "Attachment system" section below (tile-grid UI, one shared `fileKey` per row) describes an earlier iteration. The current, shared-with-single-voucher design (table UI, per-attachment `isIgnore`, per-file `fileKey`, `deletedAttachmentIds`) is in [[row-wise-attachment-system]] — read that first for anything attachment-related. Also see [[voucher-particular-field-resize]] for the Particular-field drag-to-resize work, and [[permission-fallback-exceptions]] for the TaxPermission carve-out referenced below.

## Files
- `src/accounting/components/GLmodule/Voucher365.jsx` — per-voucher row table (rendered once per voucher inside `VoucherAccordionItem`)
- `src/accounting/components/GLmodule/Helpers365/VoucherAccordionItem.jsx` — per-voucher header fields (Date/Type/Narration/Rate) + renders `Voucher365`
- `src/accounting/components/GLmodule/MultiVoucher365.jsx` — top-level batch page, owns `moduleWiseTransactions` (the voucher list)
- `src/accounting/components/GLmodule/Helpers365/OverlayInput.jsx` — shared account-details popup input
- `src/accounting/components/GLmodule/Helpers365/RowAttachmentModal.jsx` — new, wraps `CommonModal` + `MultiVoucherAttachment` for per-row attachments
- `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js` — `singleTransaction` (row defaults), `mapTransactionsForApi`
- `src/accounting/components/GLmodule/Helpers365/multiVoucherValidation.js` — yup schema
- `src/accounting/components/GLmodule/Helpers365/__common_styles_365.css`

## Dr/Cr row-exclusivity rule
Row 1 (index 0) may carry **both** Dr and Cr **only while it's the lone row in that voucher** — that's the "single voucher" case. The moment a 2nd row exists (`transactionRow.length > 1`), row 1 stops being exempt too — it already has exactly one side filled at that point (the `+ Row` button disables itself once row 1 has both sides filled, via `isSingleVoucherComplete`), so it just starts following the same Dr-XOR-Cr rule as every other row.

Every non-exempt row: whichever side has no amount gets its Dr/Cr amount input, Account Details (`OverlayInput` + subfields), and Descriptions **disabled** — computed live via `watch()` on the sibling field, not stored state. `handleDrCrInput` clears the other side's amount + sweeps and clears every field belonging to that side (`clearSideFields`, keyed by the `offset_` prefix) so a stale value can never sit in a disabled field.

**Rejected alternative** (tried and reverted per user correction): pre-determining which side is disabled for row 2+ based on row 1's own filled side (`laterRowsDrDisabled`). The correct behavior is per-row self-exclusion for every non-exempt row, not inheritance from row 1.

`ROW_SHARED_FIELD_KEYS` (Set: `id`, `isIgnore`, `budgetAmount`, `drAmount`, `crAmount`, `attachment`, `reference`) — fields every row carries regardless of side, never touched by `clearSideFields`'s sweep. **Any new row-level field that isn't side-specific must be added to this Set**, or it'll be wrongly wiped whenever that row's Dr or Cr side gets disabled.

## Per-row attachment (replaces old per-voucher attachment)
`attachment: []` moved from voucher-level (`newVoucher`) to row-level (`singleTransaction`). UI: `MdAttachFile` icon + count badge (only shown when count > 0) per row, opens `RowAttachmentModal` scoped to `${accessor(index)}.attachment`. Submission-side (`MultiVoucher365.jsx`'s `submitJournal`): `singleLevelFiles` now flattens off **raw form data** (`data.moduleWiseTransactions[].moduleWiseTransactionDetails[].attachment`), not `formattedPayload`, since `mapTransactionsForApi`'s output never carries `attachment` (not one of its destructured/re-emitted fields) — still tagged with the same `voucherId: voucherIndex + 1` correlation used for the upload/response matching.

## Table column order (as of this redesign)
SL | Account Details | Descriptions | Dr. Amount | Cr. Amount | Account Details (offset) | Descriptions (offset) | Budget | Reference | Ex. Tax | Attachment | Action

Budget moved from 3rd position to just before Ex. Tax. Reference is a new per-row field (`reference` in `singleTransaction`, carried through `mapTransactionsForApi`'s both Dr-leg and Cr-leg pushes identically since it's a shared per-row note, not split like `accountParticular`/`offset_accountParticular`).

## Totals row realignment
Leading spacer `colSpan` had to be recomputed every time a column was added/removed after it — it must always sum to exactly the columns it visually spans, or `+ Row`/Delete cell (both use `rowSpan`) silently shifts left into the wrong column. Also removed the "Amount In Words" row entirely (and its `totalDrCrAmountInWords`/`toWords` import, now dead code).

## Narration relocated, Other Info + voucher-wide Exclude-From-Tax disabled
- Narration (`genParticular`) moved from the table's totals row into `VoucherAccordionItem.jsx`'s top field grid, between Voucher Type and Rate Type.
- "Other Info" (`OverlayInput` + `descriptionFields`) in `Voucher365.jsx`'s totals row is commented out (not deleted) — replaced by an empty filler `<td>` sized to preserve column alignment for what comes after it.
- Voucher-wide "Select All (Exclude From Tax)" checkbox (`VoucherAccordionItem.jsx`, `handleIsIgnore`) was commented out for a while (redundant-seeming once each row got its own Ex. Tax checkbox) but was **restored 2026-07-22** as a frontend-only convenience: it still cascades `isIgnore` to every row on check/uncheck, and `Voucher365.jsx`'s `rowExcludedFromTax` still syncs it back to "checked" when every row happens to already be checked individually. What changed: this voucher-level `isIgnore` is now **deliberately excluded from the submit payload** (`MultiVoucher365.jsx` no longer sends `item.isIgnore` in `formattedPayload.moduleWiseTransactions`) — the backend derives tax exclusion purely from each row's own `isIgnore` now, so the master checkbox is UI-only, never wire-level. Same restoration + same payload-omission applied to the single-voucher equivalent (`Journals/components/FormActions.jsx` + `useVoucherSubmit.js`).

### Checkbox moved into the accordion header (2026-07-23), custom expand/collapse icon
Per updated customer UI (screenshot), the "Select All (Exclude From Tax)" checkbox (relabeled to the shorter "Exclude Tax" for the header row) moved from the bottom of `Accordion.Body` up into the accordion's header, next to "Voucher # N". This created a real conflict: react-bootstrap's `Accordion.Header` renders the *entire* row as one big `<button class="accordion-button">` — any click anywhere in it (including the checkbox) toggles expand/collapse.

Fixed by dropping `Accordion.Header` entirely for this item and building a **plain, non-toggling `div`** as the header instead (`Accordion.Body` doesn't require a sibling `Accordion.Header` to work — it reads `eventKey` from the same `Accordion.Item` context regardless). Expand/collapse is now driven *only* by a small dedicated icon button (`AccordionToggleIcon`, module-level component in this file) built with react-bootstrap's `useAccordionButton(eventKey)` hook — the same context-wiring `Accordion.Header` uses internally, just scoped to one icon instead of the whole row. Icon swaps `MdAdd`/`MdRemove` based on `isExpanded = openKeys?.includes(key)`. Net effect: clicking the "Voucher # N" label or the Exclude Tax checkbox no longer toggles the accordion at all - only the +/- icon does, exactly matching the requested behavior (no `stopPropagation` hacks needed, since the row itself was never a button in the first place).

### Toggle icon shape + solid-border card style (2026-07-23)
`AccordionToggleIcon`'s first version (`btn btn-sm btn-light` + fixed `width`/`height` + `borderRadius: '50%'`) rendered as an **ellipse, not a circle** — the exact same root cause as the attachment-count-badge bug in this same file's history: Bootstrap's `btn`/`btn-sm` classes carry their own padding/line-height that fights a fixed width/height box. Fixed by dropping the Bootstrap button classes entirely (`padding: 0`, `lineHeight: 1`, explicit flex-centering) and changing the shape itself to a small rounded-**square** (`borderRadius: '0.375rem'`, not `50%`) with a solid `var(--primary)` background and `var(--on-primary)` icon color (theme-safe per CLAUDE.md's `--on-primary` convention — never hardcode white next to `background: var(--primary)`).

Per updated customer UI, each multivoucher "block" (batch-fields row, dimension-loading skeleton, per-voucher accordion item, bottom Clear/Submit row) switched from `.tiles-card`'s soft drop-shadow to a solid border. Rather than editing `.tiles-card` itself (shared by unrelated pages — `BatchWiseTransactionDetails.jsx` report view, `Journals.old.jsx`, single voucher's `FormActions.jsx`), added a `.multi-voucher-block` modifier class in `__common_styles_365.css` (`border: 0.0625rem solid #e9ecef; box-shadow: none;`, dark-mode override via `[data-theme-version='dark']` — same established pattern as this file's existing `.custom-overlay-card`) and applied it alongside `tiles-card` on all 4 block `div`s in `MultiVoucher365.jsx` + `VoucherAccordionItem.jsx` only.

### Checkbox position/label parity ported to single voucher (2026-07-23)
Single voucher has no per-item accordion header to attach the checkbox to (it's one flat form, not a list of collapsible vouchers), so there's no exact equivalent of "next to Voucher # N". Moved it instead to the **top of the whole form**, right-aligned, in `Journals/index.jsx` — first thing rendered inside `<form>`, before `commonSections.map(...)` — using the same light-yellow highlighted box style and the same shortened "Exclude Tax" label as the batch version (tooltip text unchanged). Gated with the same `isReady`/blur treatment (`styles['table-container']`/`styles['blur']` from `Journals.module.css`) already used for the cheque section and the row table, so it's equally inert until voucher date + type are picked.

Removed entirely from `FormActions.jsx` (the bottom of the form) along with the props that existed only to support it (`hasExcludePermission`, `isReady`, `handleIsIgnore`, and the `Journals.module.css` import) — `FormActions` is now just the Save/Update Template + Submit/Update buttons + template modal. `<FormActions>`'s call site in `Journals/index.jsx` was trimmed to match. The per-row Ex. Tax permission check passed to `EntryTable` (`hasExcludePermission={hasSingleVoucherExcludePermission}`) is a **separate, unrelated** prop on a different component (gates the per-row checkboxes inside the table itself) and was left untouched.
- The "Tag" section (badge add UI: text input + color picker + add button) is also commented out in `VoucherAccordionItem.jsx`. Badge *display* + `removeBadge` in the accordion header stay live.

## Voucher Delete button moved into the table
Moved from a plain flex row above the table (`VoucherAccordionItem.jsx`) into `Voucher365.jsx`'s totals row, in the same `rowSpan` cell that used to hold `+ Row` (now aligned with the **Action** column instead — `+ Row` shifted to sit in the **Reference** column of that same row). Passed down as `onDeleteVoucher={() => deleteVoucher(voucherIndex)}` + `canDeleteVoucher={voucherForms?.length >= 2}` props.

### `+ Row` moved out of the totals row into a per-row Action cell (2026-07-29)
Superseded the "`+ Row` sits in the Reference column of the totals row" design above. `+` (`MdAddCircle`) now renders **inside the Action column of the last body row only**, side by side with that row's own `-` (`MdRemoveCircle`), and travels down/up as rows are added/removed. The totals row's Reference-column cell is gone — its three filler `<td>`s collapsed into one `colSpan={hasMultiVoucherExcludePermission ? 6 : 5}` spanning offset-Acc-Details → Attachment (verify: `2+1+1+1+6+1 = 12` with Ex. Tax, `11` without — must equal the header `<th>` count, per the colSpan-lockstep warning above). The voucher-level `MdDelete` still holds the totals row's Action cell at `rowSpan={3}`.

Two behaviour notes:
- **`-` is gated on row COUNT, not row position** (`canRemoveRow = transactionRow.length > 1`). Previously `onClick={() => index > 0 && remove(index)}` made row 0 permanently undeletable even with several rows; now every row including the first is removable as long as 2+ remain. Deleting row 0 is safe because `isSingleVoucherComplete`/`rowExempt` read `accessor(0)` through `watch`, so they re-derive against whatever row RHF re-indexes into position 0.
- **Don't add an `onKeyDown` Enter handler to these buttons.** They're real `<button type="button">`s (react-bootstrap `Button` renders one), so Enter/Space already activate them natively — an extra keydown handler fires *alongside* the browser's own click activation and appends two rows per keypress.

**Focus survival:** because `+` lives on the last row, appending unmounts the very button that was just activated and focus would fall back to `<body>`, killing keyboard flow after one Enter. `addRowBtnRef` + a `shouldRefocusAddRow` flag re-focus it in a `useEffect` keyed on `transactionRow.length`, so `+` can be Enter-pressed repeatedly. Non-last rows render an `aria-hidden` fixed-width `<span>` placeholder in the `+` slot so `-` stays horizontally aligned without introducing a focusable tab-order dead stop.

**Gotcha — `CommonTooltip` causes horizontal table overflow**: `CommonTooltip` (`src/accounting/components/common/CommonTooltip.jsx`) is not a real hover-only tooltip — it renders its label as an absolutely-positioned `<span>` (`opacity: 0` by default, shown via a `:hover` sibling-selector), centered under its parent (`left: 50%; transform: translateX(-50%)`). Even at `opacity: 0` it still occupies layout space, and since it's wider than an icon-only button, it can stick out past a container's edge and get picked up by `.table-responsive`'s `overflow-x: auto` as scrollable content — a phantom horizontal scrollbar with nothing visibly overflowing. Fix applied: dropped `CommonTooltip` for the Delete button, used a native `title="Delete"` attribute instead. Watch for this any time a `CommonTooltip`-wrapped button sits in the last column of a bordered/responsive table.

Also: removed the `<Button>` wrapper around the Delete icon per user preference — bare `MdDelete` icon (`2rem`, matching `MdAddCircle`/`MdRemoveCircle` sizing convention elsewhere in this file) with `onClick` gated by `canDeleteVoucher` and gray/red + not-allowed/pointer styling for disabled state (same pattern as the row-remove icon), no Button component.

## Configurable font size - whole batch voucher page, INCLUDING portalled react-select menus
`__common_styles_365.css` + `MultiVoucher365.jsx`. Originally scoped to just `.custom-table-wrapper` (the row table); widened (2026-07-23) to the whole page, then further widened same-day to also reach react-select's portalled dropdown menus.

**The portal problem**: react-select's menu renders via `menuPortalTarget={document.body}` (`CommonInputFields.jsx`'s `AccReactSelectInputController`, `classNamePrefix="select"`) - this escapes `.multi-voucher-container`'s own overflow clipping, but it also means the menu is a **direct child of `<body>`**, outside `.multi-voucher-container`'s DOM subtree entirely. A `.multi-voucher-container *` descendant selector physically cannot reach it, no matter how it's written.

**The fix**: declare `--voucher-table-font-size` on a class toggled onto `<body>` itself (`multi-voucher-page-active`, added/removed by a mount/unmount `useEffect` in `MultiVoucher365.jsx`) instead of on `.multi-voucher-container`. Since `document.body` is a genuine DOM ancestor of *both* `.multi-voucher-container` (normal nesting) *and* the react-select portal (appended directly under `body`), the custom property inherits down to both through the real DOM tree - portals only break the *React* tree, not the actual DOM tree, and CSS custom property inheritance follows the DOM.
```css
body.multi-voucher-page-active {
  --voucher-table-font-size: 12px; /* one variable resizes the WHOLE batch voucher page, portals included */
}
.multi-voucher-container,
.multi-voucher-container * {
  font-size: var(--voucher-table-font-size) !important;
}
.select__menu-portal,
.select__menu-portal * {
  font-size: var(--voucher-table-font-size) !important;
}
```
`.select__menu-portal` is react-select's own global portal class (same `classNamePrefix` used app-wide) - this rule looks page-agnostic but isn't in practice: `--voucher-table-font-size` is only ever defined while `body.multi-voucher-page-active` is present, so on every other page the `var()` reference is invalid-at-computed-time and (since `font-size` is an inherited property) silently resolves to the inherited value - a no-op everywhere except this page. **Don't reuse `.select__menu-portal` as a global selector for anything that isn't similarly gated by an undefined-elsewhere custom property** - it would otherwise affect every react-select dropdown in the app, not just this one.

### A second, unrelated portal was missed: OverlayContainer.jsx's Account Details popup
`react-select`'s `.select__menu-portal` isn't the only portal in this feature. `Helpers365/OverlayContainer.jsx` (the "Account Details" popup opened from `OverlayInput.jsx`, shared by both batch (`Voucher365.jsx`) and single voucher (`Journals/components/EntryTable/EntryRow.jsx`)) does its own `ReactDOM.createPortal(..., document.body)`, with its own class (`custom-overlay-card`) - completely separate from react-select. Needed the identical `--voucher-table-font-size` treatment added to `.custom-overlay-card, .custom-overlay-card *` alongside `.select__menu-portal`. Same safety property holds: only active while `body.multi-voucher-page-active` is present, so single voucher's popup is unaffected.

**When "the font size didn't apply in the popup" comes up again for this feature**: check whether the reported popup is react-select's own menu (`.select__menu-portal`) or one of this codebase's several *custom* `ReactDOM.createPortal`-to-`document.body` components (`OverlayContainer.jsx` is one; there may be others - `RowAttachmentModal`, the collapsed-sidebar flyout, etc. use different escape mechanisms per [[navigation-responsive-architecture]] and aren't necessarily portals to `document.body`). Each portal-to-body component needs its own CSS rule added; there's no single selector that catches all of them.

### OverlayContainer.jsx also had a real positioning bug - popup drifted from its input on scroll
Before this fix, `OverlayContainer.jsx` computed its position **once**, at mount, as `position: 'absolute'` using `targetRef.current.getBoundingClientRect()` + `window.scrollY` - textbook version of the anti-pattern in [[css-layout-viewport-gotchas]] item 8. Two compounding problems:
1. No scroll/resize listener at all, so the computed `top`/`left` never updated after mount.
2. `.multi-voucher-container` (the batch page's own wrapper) is an **inner** `overflow-y: auto` box, not the window - scrolling it never changes `window.scrollY`, so even a page that *did* re-render wouldn't have recomputed anything meaningful from that value.

Net effect: scroll the accordion list after opening an Account Details popup, and it stays pinned to its original screen coordinates while its input field (and the whole row) moves out from under it - visually detaching and overlapping unrelated content below (e.g. the sticky/footer area).

Fixed using the exact same recipe already established in `CommonInputFields.jsx`'s `AutoComplete` component: `position: fixed` (viewport-relative, so no `window.scrollY` arithmetic needed) + the target's rect tracked in state + `window.addEventListener('scroll', updateRect, true)` (capture `true` so scroll events from nested scrollable ancestors fire it too, not just the window) + a `resize` listener, both registered only while the popup is mounted (this component only ever mounts while `OverlayInput.jsx`'s `isActive` is true, so there's no separate open/closed gate needed - the effect's own mount/unmount lifecycle *is* the gate). **Any other component in this codebase found computing a screen position once via `getBoundingClientRect()` without a matching scroll/resize listener has this exact same latent bug** - check for it opportunistically.

### OverlayContainer.jsx follow-up: still ran off the bottom of the viewport for inputs low on the page
Fixing the scroll-drift bug (above) wasn't enough - the popup always opened **downward** from the input with no height cap, so for any input in the lower half of the viewport (or a tall field grid), it simply extended past the bottom of the screen. The lowest rows (SBU/City/Zone/HUB) were rendered but physically below the visible/interactive viewport - unreachable, not just visually clipped.

Fixed with the same up/down-flip + capped-height pattern `SideBarMenuItem.jsx`'s collapsed-rail flyout already uses:
```js
const MARGIN = 8;
const spaceBelow = window.innerHeight - rect.bottom - MARGIN;
const spaceAbove = rect.top - MARGIN;
const openUp = spaceBelow < spaceAbove;          // flip toward whichever side has more room
const maxHeight = Math.max(openUp ? spaceAbove : spaceBelow, 160); // cap to that side, floor so it's never unusably short
```
`top`/`bottom` are set as a pair with one forced to `'auto'` depending on `openUp` (same "set both, one auto" rule as the sidebar flyout - leaving the unused side unset lets an inherited/default value stretch the box). The outer wrapper div becomes `display: flex; flexDirection: column; maxHeight` and `Card`/`Card.Body` mirror that (`Card`: flex column, `minHeight: 0`; header: `flexShrink: 0` so it never gets squeezed; `Card.Body`: `overflowY: auto`, `minHeight: 0`) - so if the field grid is still taller than the capped height, only the body scrolls internally while the header (title + confirm checkmark) stays pinned and visible. `minHeight: 0` on the flex children is required - without it a flex item won't shrink below its content's intrinsic height, and `overflow-y: auto` on something that never shrinks never actually triggers (same flex `min-width`/`min-height` gotcha as [[css-layout-viewport-gotchas]] item 2, just on the cross axis).

### Flip-heuristic follow-up: don't copy the sidebar flyout's "always flip toward more room" rule verbatim
The formula above (straight port of `SideBarMenuItem.jsx`'s `openUp = spaceBelow < spaceAbove`) caused a *new*, subtler bug: whenever the input happened to sit anywhere in the upper half of the viewport, `spaceAbove` came out numerically bigger than `spaceBelow` even though `spaceBelow` was already generously more than enough to fit the whole field grid without scrolling - so the popup flipped upward into the (comparatively) smaller `spaceAbove` box for no real reason, got capped to that smaller height, and showed an unnecessary internal scrollbar despite clearly having room to spare on the page.

The sidebar flyout's menu length is unbounded/unknown, so "flip toward whichever side has more room, always" is the right call there - there's no direction that's reliably big enough on its own. This popup's content is the opposite: a small, fairly fixed-size field grid (~300px), so the right default is "open downward like normal, and only flip up if downward genuinely doesn't fit":
```js
const COMFORTABLE_HEIGHT = 320; // roughly what the field grid needs to fit without scrolling
const openUp = spaceBelow < COMFORTABLE_HEIGHT && spaceAbove > spaceBelow;
```
**Lesson for reusing a positioning pattern from elsewhere in this codebase**: match the flip heuristic to whether the popup's content size is *known/bounded* (bias toward "open in the default direction, only flip if truly necessary") or *unknown/variable* (bias toward "always flip toward more room," as the sidebar flyout does) - they're not interchangeable, and using the wrong one produces exactly this "technically-not-broken but visibly wasteful" scrollbar.

### Third follow-up: fixing the vertical scrollbar introduced an unwanted horizontal one
Textbook [[css-layout-viewport-gotchas]] item 3, just triggered from the opposite direction than usual: `Card.Body`'s style set `overflowY: 'auto'` but left `overflowX` unset (default `visible`). Per the CSS overflow spec, when one axis is `auto`/`hidden`/`scroll` and the other is `visible`, the `visible` one **computes to `auto`** too - so `overflow-x` silently became `auto` as well. The vertical scrollbar that then appears eats into the content box's available width (a scrollbar has real width, ~15-17px), and the 3-column field grid (`repeat(auto-fit, minmax(160px, 1fr))`, already sitting close to the popup's `maxWidth: 550px` cap) no longer fit in that now-slightly-narrower width - so a horizontal scrollbar appeared too, even though nothing about the grid's own content had changed.

Fixed by pinning the other axis explicitly: `overflowX: 'hidden'` alongside `overflowY: 'auto'`. **Whenever intentionally setting `overflow-y` (or `-x`) to `auto`/`scroll`/`hidden` on an element that doesn't already constrain both axes, set the other axis explicitly too** (`hidden` if it should never scroll, `clip` if literally nothing should ever be allowed to escape and no promotion is wanted at all) - don't rely on the browser default for whichever axis you didn't touch.

### Tooltip-style pointer arrow, aimed at the actual field (not the popup's own offset corner)
Since the popup can now open either above or below its input, added a small CSS-triangle arrow (border-trick: transparent left/right borders + a colored top or bottom border) so it's visually obvious which field the popup belongs to - same idea as a standard tooltip caret.

Two things worth remembering if this is ever touched again:
- **Horizontal position must be computed from `rect` (the real input), not from the popup's own `left`.** The popup's `left: rect.left / 1.4` is an existing, unexplained scaling quirk that shifts the popup noticeably left of the input itself for inputs further right on the page. The arrow's horizontal offset is `rect.left + rect.width / 2 - popupLeft` - the input's true center, translated into the popup's own local coordinate space - then clamped to a 16px margin from either edge so it can never render past the card's rounded corners for inputs very near the left/right edge of the popup.
- **Color the arrow to match whichever surface it touches, not a single fixed color**: pointing up (`openUp: false`, popup below the field) touches the header bar, so its fill is `var(--primary)` (the header's own background); pointing down (`openUp: true`, popup above the field) touches `Card.Body`'s bottom edge, so its fill is `var(--card-bg)`. Using the wrong one for either state leaves a visible color seam at the point where the triangle meets the card.

## Performance: don't subscribe to `formState.errors` in a large dynamic-row form
See [[asset-group-create-tree-mapping]] — same root cause found in `AssetGroupCreate.jsx` applies here too if a similar giant dynamic-field form pattern is reused: `CommonInputFields`' text/textarea inputs (`CustomInput` in `CommonInputFields.jsx`) call `control.setError(name, null)` on every keystroke, and RHF's `setError` broadcasts to every component that reads `formState.errors` regardless of whether the error value actually changed. If a component with many rows/fields destructures `formState: { errors }` at the top level, every keystroke in *any* field re-renders the *entire* component tree. Fix: don't read the live `formState.errors` when the form has no resolver (so `errors` was never going to hold a real message anyway) — pass a stable empty object instead to break the subscription.

## Gotcha — object-spread order silently overwrote per-field `disabled` rules
When the Dr/Cr side-disabling was added, the `subFields` array built for `OverlayInput` did:
```js
subFields={accountSubFields?.map((subField) => ({
  ...subField,           // includes each field's OWN disabled (e.g. "S / C / E" scbId's `!reconGLdropDownURL?.url` recon-gating, or Account Name's hardcoded `disabled: true`)
  ...,
  disabled: drDisabled,  // <-- unconditionally clobbered it
  ...
}))}
```
Since `disabled: drDisabled` came *after* the `...subField` spread, it silently broke the recon-linked-account interactivity gate (S/C/E field only interactive when `isReconGL`) AND made the always-read-only "Account Name" field editable whenever its side was active. Fixed by combining instead of replacing: `disabled: drDisabled || subField?.disabled` (both Dr-side and Cr-side blocks). **Any time a spread-with-computed-override pattern like this is touched again, check whether the spread source object already carries its own per-item `disabled`/similar flag that must be OR'd in, not clobbered.**

## Attachment system: single-request multipart submission + config-driven limits + tiles + upload progress
Built out over several follow-up passes after the initial per-row-attachment work above. Files added:
- `Helpers365/batchVoucherConfig.js` — single source of truth for every tunable limit: `MAX_VOUCHERS_PER_BATCH` (50), `MAX_FILE_SIZE_MB` (5, per file), `MAX_VOUCHER_ATTACHMENT_SIZE_MB` (10, sum of one voucher's rows), `MAX_BATCH_ATTACHMENT_SIZE_MB` (100, sum across the whole batch — bumped up from an initial 40 once real usage showed batches can be large), `ALLOWED_ATTACHMENT_TYPES`, plus `mbToBytes`/`bytesToMB`/`sumRowsAttachmentBytes` helpers (the last one shared between the submit-time validator and the live per-voucher UI indicator — don't duplicate it).
- `Helpers365/AttachmentTile.jsx` — small (~6rem) tile: ext-colored background, file icon, 2-line clamped filename, size, circular "×" remove badge.
- `utils/useUploadProgressSwal.js` — sibling to `useLoadingSwal.js`, same open/close lifecycle, but renders a live percentage bar (`Swal.update({ html })` on each progress tick) instead of a bare spinner. Built because a 100MB batch upload is slow enough that a spinner alone reads as "hung."

### Backend contract change: no more follow-up attachment-upload call
Previously: submit vouchers as JSON → get a per-voucher id back → separately POST attachments keyed by that id. Now `ModuleWiseTransactionMultipleAdd` (`API.PostMultipleVouchers`) takes everything in **one multipart request**:
- `form.append('payload', JSON.stringify(formattedPayload))` — the JSON voucher array, unchanged shape otherwise.
- Every row's actual `File` objects appended under a `voucher-<n>-row-<m>` key (1-based on both voucher and row index) — built by `collectRowFiles` in `MultiVoucher365.jsx`, walking the *raw* form data (not `formattedPayload`, since `mapTransactionsForApi`'s mapped output never carries the file objects).
- `mapTransactionsForApi(formData, voucherIndex)` now takes the voucher's index and stamps each mapped leg with `attachments: [{ fileKey, isIgnore }]` so the backend can correlate JSON rows to multipart files.
- **Dr/Cr ambiguity tie-break**: a row with both sides filled (only possible for row 1 in single-voucher mode) produces two mapped legs from one input row. The **Dr leg always claims the fileKey**; the Cr leg gets `attachments: []`. Otherwise (normal Dr-XOR-Cr rows) whichever leg exists gets the fileKey.
- `usePost` (`accounting/hooks/use-post.hook.js`) gained an optional 5th param `onUploadProgress`, forwarded into axios's request config only on the multipart branch — fully backward compatible, no other caller passes it.

### `MultiVoucherAttachment.jsx` UI redesign
- **Always-visible dropzone**: the drag-and-drop area + "Upload" button used to be hidden entirely once any file was attached (`{(!value || value.length===0) && (...)}` gate) — meaning there was no visible way to add more files after the first drop, even though `onDrop` already appended rather than replaced. Removed that gate; the dropzone is now permanently rendered.
- **Tiles moved outside/below the dropzone**: previously nested inside the same `getRootProps()` wrapper as the upload prompt; now a separate block rendered after `<Dropzone>`, not competing with it visually.
- **Per-voucher "space left" indicator**: the 10MB cap is voucher-wide (across all rows), not per-row, so a single row's own `value` isn't enough info. New prop `voucherRowsFieldName` (path to the whole voucher's row array, e.g. `moduleWiseTransactions.<i>.moduleWiseTransactionDetails` — passed in from `Voucher365.jsx` via `RowAttachmentModal`) lets the component `useWatch` all sibling rows and show "`X`MB used of `Y`MB per voucher / `Z`MB left" + a color-coded progress bar. Also proactively rejects a drop at drop-time if it would exceed the voucher cap (not just at final submit).
- Per-file size cap, allowed types, and the "max 5MB each" instruction text now read from `batchVoucherConfig.js` instead of being hardcoded per-component.

### Submit-time validation (`MultiVoucher365.jsx`, before the confirm dialog)
- Voucher count: `notifyError` if `> MAX_VOUCHERS_PER_BATCH` (the "+ Voucher" button also had a silent `>= 50` no-op guard before — now shows the same error instead of silently doing nothing).
- Per-voucher attachment total (`voucherAttachmentBytes` → `sumRowsAttachmentBytes`) vs `MAX_VOUCHER_ATTACHMENT_SIZE_MB`.
- Running batch-wide total vs `MAX_BATCH_ATTACHMENT_SIZE_MB`.

### Attachment count badge — must stay circular
The `MdAttachFile` icon's file-count badge (top-right of the icon button) used Bootstrap's `rounded-pill` + asymmetric `padding: '0.15em 0.4em'`, which reads as oval, not round. Fixed with equal fixed `width`/`height` (`1.1rem`), `borderRadius: 50%`, zero padding, flex-centered content. If this badge (or a similar count badge elsewhere) looks oval again, check for asymmetric padding fighting a `border-radius: 50%`/`rounded-circle` intent — `rounded-pill` is NOT the same as a circle unless width equals height.

## Cheque info ("Include Cheque Information") — ported from `Journals.old.jsx`, one per voucher

> **SUPERSEDED 2026-08-02 — read [[voucher-cheque-section]] first.** The
> checkbox, its `includeChequeInfo` RHF field, the `.when('includeChequeInfo')`
> yup gating and the `&& !!item?.includeChequeInfo` payload condition described
> below are all **gone**. The section is a collapsible accordion now (closed by
> default, auto-expands on error), validation is all-or-nothing keyed on whether
> any cheque field holds a value, and the payload gate uses the same
> `hasChequeData()` helper. Everything below is kept for the parts that DID
> survive — `buildChequeFields`, `BankChequeSection`'s reuse across both forms,
> the relative-name handling, and the blur gate.
Batch voucher previously had zero cheque-related code. Added per-voucher, mirroring the single-voucher (`Journals/index.jsx` + `useVoucherSubmit.js`) flow exactly, scoped by `rowIndexKey = moduleWiseTransactions.<voucherIndex>`.

**Shared field config extracted**: `Journals/config/voucherSections.js` now exports `buildChequeFields({ namePrefix, bankDropOptions, branchDropOptions })` — the 8 cheque field defs (bankId, bankBranchId, bankAccountNo, party, chequeNo, chequeType, passDate, expireDate), parameterized by `namePrefix` so both single voucher (`namePrefix: ''`) and batch (`namePrefix: `moduleWiseTransactions.<i>.``) build the same field list without duplicating it. `chequeSection` in that file now just calls this helper.

**`BankChequeSection.jsx` (`Journals/components/`) is reused as-is by batch** (field-name-agnostic by design), but had two hardcoded exact-name checks that only worked for single voucher's flat names — fixed to be relative so nested batch paths work too:
- `field?.name === 'expireDate'` (date-min-bound-by-passDate) → `field?.name?.endsWith('expireDate')`
- The bankId→bankBranchId reset-on-change (`if (field?.name === 'bankId') setValue('bankBranchId', ...)`) → derives the sibling name relative to the field's own name: `field.name.replace(/bankId$/, 'bankBranchId')`. Any future consumer of this component with yet another namePrefix shape gets this for free.

**`includeChequeInfo` is an RHF field, not React state** (unlike single voucher, which uses local `useState` since it only has one voucher). Stored per-voucher at `${rowIndexKey}.includeChequeInfo` so `MultiVoucher365.jsx`'s submit handler (a sibling component, one level up) can read it via the watched `moduleWiseTransactions` array — local child-component state wouldn't be reachable there. Never sent to the backend as its own key; it and `voucherCategoryCode` only gate whether `bankCheque` gets built.

**`VoucherAccordionItem.jsx` additions**: `voucherCategoryCodeName`/`chequeInfoName` path builders, `selectedDocumentType = watch(voucherCategoryCodeName)`, `isBankPath` gate, per-voucher `bankDropOptions`/`branchDropOptions` (`useGET(API.DROPDOWN_BANK / API.DROPDOWN_BANK_BRANCH, ...)`, conditioned on `isBankPath`), `resetChequeFromDataInformation` (clears all 8 fields), `handleVoucherCategoryChange` (sets `voucherCategoryCode` from the selected option's `.code`, wired as `onChangeHandler` on the Voucher Type field — which had no onChangeHandler before this), `handleChequeBox`. `<BankChequeSection>` renders only when `selectedDocumentType === postingKeyTypesMap.get(3)` (Bank), placed right after the header field row (`div#c1`), before `<Voucher365>`.

**Validation** (`multiVoucherValidation.js`): added `requiredWhenChequeChecked()` (a per-voucher `.when('includeChequeInfo', ...)` yup helper, same shape as `SingleVoucherValidation.js`'s `requiredWhenChecked()` but keyed on the new `includeChequeInfo` field directly — batch doesn't have single voucher's separate `checkDetailsForm` split) applied to all 8 cheque fields inside the per-voucher object schema.

**Payload** (`MultiVoucher365.jsx`): each voucher's `bankCheque` object is included via conditional spread — `...(includesChequeInfo && { bankCheque: {...} })` — **omitted entirely when not applicable, never sent as `null`**, matching `useVoucherSubmit.js`'s single-voucher convention (`const { bankCheque, ...rest } = payload`). `chequeAmount` is computed inline per voucher as the sum of that voucher's own row `crAmount`s (single voucher's equivalent: `totalAmounts().totalCrAmount`) — batch has no shared per-voucher totals hook, so this is a local `reduce` over `item.moduleWiseTransactionDetails`.

**No pre-fill/edit-mode work needed**: batch voucher is create-only (see [[row-wise-attachment-system]]'s edit-mode-unstable note) — pre-fill on update only applies to single voucher, and was already correctly implemented there (`useJournalForm.js`'s `values` reads `invoiceEditData?.bankCheque?.*`) before this change; verified, not modified.

**No explicit defaults added to `newVoucher`/`initialConfiguration.js`** for these fields — confirmed single voucher's own `initialValues` also doesn't pre-declare `bankId`/`chequeNo`/etc. (RHF registers them on-mount once `BankChequeSection`'s inputs render), so batch's `newVoucher` deliberately stays consistent with that same convention rather than diverging.

**Blurred/disabled until voucher date + type are picked**: `Voucher365.jsx`'s row table blurs itself (`styles['table-container'] styles['blur']`, from `Journals.module.css` — compound selector `.table-container.blur { filter: blur(5px); pointer-events: none; }`) via its own `canShow = !!selectedVoucherDate && !!selectedVoucherType`. The cheque section and the "Select All (Exclude From Tax)" checkbox live in `VoucherAccordionItem.jsx`, a sibling/parent of `Voucher365`, so they don't automatically inherit that blur. Fixed by computing the same gate independently in `VoucherAccordionItem.jsx` (`canShowRowActions = !!watch(`${rowIndexKey}.transDate`) && !!watch(`${rowIndexKey}.voucherCategoryId`)`) and wrapping both sections in their own `div` using the same `table-container`/`blur` module classes (imported from `../Journals.module.css`). Two independently-blurred elements sharing one condition, not one shared DOM wrapper — simpler than threading `canShow` out of `Voucher365.jsx` as a prop, and visually/functionally identical (both go blurry and non-interactive in lockstep with the table).

**Same fix ported to single voucher for parity** (`Journals/index.jsx`, `Journals/components/FormActions.jsx`) — this gate already existed for `EntryTable.jsx`'s row table (`isReady={!!watch('voucherCategoryId') && !!watch('transDate')}`, pre-existing, not part of this change) but not for the cheque section or the "Select All" checkbox:
- `Journals/index.jsx`: extracted `isReady` into a local variable (was inlined only at the `EntryTable` call site), reused it to wrap the `<BankChequeSection>` render in a `table-container`/`blur` div, and passed `isReady` down to `<FormActions>` as a new prop.
- `FormActions.jsx`: accepts the new `isReady` prop, appends the same two module classes to the "Select All" checkbox's wrapper `div` (the Submit/Update/Reset buttons and template modal in the rest of `FormActions` are untouched — only the checkbox block blurs).
- Both single and batch now import `styles` from the same `Journals.module.css` (single voucher: `../Journals.module.css` from `index.jsx`, `../../Journals.module.css` from `FormActions.jsx`; batch: `../Journals.module.css` from `Helpers365/VoucherAccordionItem.jsx`).


## Row-level yup errors don't clear on typing — `trigger(rowPath)` (2026-08-02)

"Dr or Cr amount is required" stayed on screen after a valid amount was typed,
until the next submit. **Reproduced in a standalone harness on this project's
exact React 19.2.7 / RHF 7.81 / yup 1.7.1**, which ruled out both obvious
suspects: it persists with `CustomInput`'s `control.setError(name, null)` hack
removed, and with `mode: 'onChange'`.

**Cause:** batch's `dr-or-cr` is an object-level yup test with no `path`, so its
error lands on the **row object** —
`errors.moduleWiseTransactions[0].moduleWiseTransactionDetails[0]` — which is
exactly where `Voucher365.jsx` reads `rowErrorMessage` from. RHF's per-field
revalidation only ever clears errors at or **below** the changed field's own
name, so it never touches the parent row node.

Single voucher is unaffected: its `dr-or-cr` uses
`this.createError({ path: '...drAmount' })`, so the error sits on a real field
and RHF clears it normally. (Message text tells them apart: batch says
"Dr or Cr amount is required", single "One of Dr or Cr amount is required".)

**Fix:** `trigger(accessor(index))` in `handleDrCrInput`, with `trigger` threaded
`MultiVoucher365 → VoucherAccordionItem → Voucher365` (it was already sitting
commented-out in the `useForm` destructure). Guarded on a row error actually
being on screen — `trigger()` runs the whole resolver, and doing that per
keystroke per row in a 50-voucher batch is not free.

Verified: submit-empty → error; type 100 → clears; **clear it again → error
correctly returns** (a `clearErrors` shortcut would have passed the first two
and silently broken the third); typing into Cr works too, same shared handler.

> **SUPERSEDED 2026-09-13 — read [[voucher-validation-error-paths]] first.**
> The `trigger(rowPath)` workaround described above is **gone**. All five row
> rules now raise on a real FIELD (`this.createError({ path })`) and clear
> natively; the four array-level rules moved to a sibling key. The note below
> about what was "still latent" is closed out.

**Was still latent, NOW FIXED (2026-09-13):** `chart-dr-link`,
`offset-cr-link`, `recon-field`, `offset-recon-field` were also
row-object-level. The amount-driven ones were covered by the `trigger` fix; the
ones cleared by picking a Chart of Account or recon GL were not —
`setValue(..., { shouldValidate: true })` validates only that field name and
hits the identical ancestor problem. See
[[voucher-validation-error-paths]] for the fix and for two things this note got
wrong: the `trigger` was off by one keystroke, and `dr-or-cr` was *masking* the
other four rather than merely coexisting with them.

## Density + scrollbars (2026-08-02)

- The page-wide font-size rules (`--voucher-table-font-size`) are now prefixed
  with `body.multi-voucher-page-active`, taking them from (0,1,0) to (0,2,1).
  Several app-wide `!important` font-size rules match elements in here at the
  *same* specificity — `.common-field-label` (1rem), `.rs-custom-date-picker *`
  (0.9rem), `.btn-sm` (0.813rem), every `.fs-N` — and a tie between two
  `!important` declarations is settled by stylesheet injection order, which for
  a component-imported CSS file vs the SCSS bundle is not something to rely on.
- The row table's horizontal scrollbar was overridden UP to `0.825rem`; matched
  to `_ui-scrollbar.scss`'s app-wide `0.5rem`.
- Gaps: `padding-bottom` on `.table-responsive`, `padding-right` on
  `.multi-voucher-container`. A space-reserving scrollbar is laid out between
  the inner border edge and the **outer** padding edge, so padding reads as a
  gutter rather than being swallowed. (Verified in-browser for the geometry;
  headless Chromium uses overlay scrollbars so the bar's final position within
  that gutter wasn't observable.)

## Account Details popup redesign (2026-08-22)

`Voucher365.jsx`'s `accountSubFields` + `Helpers365/OverlayContainer.jsx`.
**Presentational only — the payload is byte-identical**, see the proof at the end.

### Account Number is a searchableDropdown now, not an autocomplete
It only ever *behaved* as a picker (every selection routes through
`handleCOA_detail`; free text was never accepted), so the control now matches:

```js
type: 'searchableDropdown',
options: glOptions,          // allGLs + a computed displayLabel
dataLabel: 'displayLabel',   // "Account Name (Account Number)"
dataValue: 'accountNo',      // stored value UNCHANGED
fullWidth: true,
```

`glOptions` pre-computes `displayLabel` onto each option because
`AccReactSelectInputController` takes a `labelKey` (one field name) and has no
render hook — same workaround as [[asset-group-create-tree-mapping]]'s GL
dropdowns. Bonus: react-select searches the combined string, so typing either
the name **or** the number finds the account.

The stored value stays the account NUMBER: the controller's
`handleSelectChange` does `onChange(option?.[valueKey] ?? null)`, and its
`selectedOption` memo resolves a stored value back through
`availableDropdownList.find(o => o[valueKey] === value)[labelKey]`, so a saved
row still renders as "Name (Number)". `handleCOA_detail(option, field)` receives
the same object from `onChangeHandler` that it used to get from
`getSelectedValue` — including `null` on clear.

**Lost in the swap:** the Enter-advances-to-next-field behaviour, which was an
`AutoComplete`-only opt-in. See [[voucher-keyboard-navigation]].

### `hidden: true` — Account Name stays in the field list, off screen
Account Name became redundant once the dropdown showed the name. It was briefly
**commented out entirely, and that broke the row's Account Details breadcrumb**:
`OverlayInput`'s `displayValue()`/`placeholderText()` walk every subField and
read its `displayFieldNameKey`, and this entry's was `'accNumber'` — i.e. it was
the only thing putting the account NUMBER into the cell summary. It also feeds
the clear-all reset.

So it is kept in `accountSubFields` with `hidden: true`, and
`OverlayContainer` renders `fields?.filter((f) => !f?.hidden)`. **Any subField
that should stop rendering but keep working must use `hidden`, not deletion.**

### Grid: `fullWidth` + a fixed 3 columns
`gridTemplateColumns` went from `repeat(auto-fit, minmax(160px, 1fr))` to
`repeat(3, minmax(0, 1fr))`, and `gridColumn` honours
`f?.fullWidth || f?.type === 'textarea'` → `'1 / -1'`. auto-fit had to go: its
track count varies with container width, so "one full-width row then 3 columns"
could not hold. Account Number is already first in the array, so `fullWidth`
alone makes it row one.

### `maxWidth` never enforced a width — `POPUP_WIDTH`
The popup wrapper is `position: fixed` with only `maxWidth`, so it
**shrink-wrapped to content** and the cap was never reached. Fixed with an
explicit `width: POPUP_WIDTH` plus `maxWidth: 'calc(100vw - 1rem)'` as the
narrow-viewport guard only.

`POPUP_WIDTH = 600` is one module constant because the width was **three
literals that drifted**: the arrow's right-edge clamp was still
`550 - ARROW_EDGE_MARGIN`, so the caret could not reach the right side of the
widened popup. Wrapper, scrolling body and arrow clamp all read the constant now.

`optionMaxWidth: f?.optionMaxWidth ?? '400px'` on the searchableDropdown branch —
the controller's 200px default truncated "Accrued-Internet Charge (10021…".

### ⚠️ Inserting a module constant split an `export`
Adding `POPUP_WIDTH` above `export const CLOSE_REASON` produced
`export` + comment + `const POPUP_WIDTH`, which silently **exported POPUP_WIDTH
and left CLOSE_REASON unexported** — while `OverlayInput.jsx` imports it, so
`reason === CLOSE_REASON.CONFIRM` would throw on every popup close. **ESLint
cannot see this** (it does not resolve imports) and it lints clean. Check
`grep -n "^export"` after inserting anything near an export.

### Why the payload cannot change (verified, not assumed)
- **Rows**: `mapTransactionsForApi` destructures a **fixed whitelist**;
  `accNumber`/`accName`/`displayLabel` are not in it.
- **Per voucher**: built from explicit named keys, never `...item`.
- **Root**: `formattedPayload = { ...data, ... }` IS a raw spread — the one place
  a stray key could leak — but no new *form-state* keys were added. `displayLabel`
  lives on option objects only, and `fullWidth`/`hidden`/`dataLabel`/`dataValue`/
  `optionMaxWidth` are field CONFIG, not form values.
- `buildDimensionItem` iterates row keys but filters to `dimension_*`; none added.
- Confirmed by grep: all four new identifiers appear only in `Voucher365.jsx`'s
  field config and `OverlayContainer.jsx`'s render — none in either submit
  builder.
