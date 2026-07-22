# Batch Voucher Dr/Cr Redesign (Voucher365.jsx)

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
- The "Tag" section (badge add UI: text input + color picker + add button) is also commented out in `VoucherAccordionItem.jsx`. Badge *display* + `removeBadge` in the accordion header stay live.

## Voucher Delete button moved into the table
Moved from a plain flex row above the table (`VoucherAccordionItem.jsx`) into `Voucher365.jsx`'s totals row, in the same `rowSpan` cell that used to hold `+ Row` (now aligned with the **Action** column instead — `+ Row` shifted to sit in the **Reference** column of that same row). Passed down as `onDeleteVoucher={() => deleteVoucher(voucherIndex)}` + `canDeleteVoucher={voucherForms?.length >= 2}` props.

**Gotcha — `CommonTooltip` causes horizontal table overflow**: `CommonTooltip` (`src/accounting/components/common/CommonTooltip.jsx`) is not a real hover-only tooltip — it renders its label as an absolutely-positioned `<span>` (`opacity: 0` by default, shown via a `:hover` sibling-selector), centered under its parent (`left: 50%; transform: translateX(-50%)`). Even at `opacity: 0` it still occupies layout space, and since it's wider than an icon-only button, it can stick out past a container's edge and get picked up by `.table-responsive`'s `overflow-x: auto` as scrollable content — a phantom horizontal scrollbar with nothing visibly overflowing. Fix applied: dropped `CommonTooltip` for the Delete button, used a native `title="Delete"` attribute instead. Watch for this any time a `CommonTooltip`-wrapped button sits in the last column of a bordered/responsive table.

Also: removed the `<Button>` wrapper around the Delete icon per user preference — bare `MdDelete` icon (`2rem`, matching `MdAddCircle`/`MdRemoveCircle` sizing convention elsewhere in this file) with `onClick` gated by `canDeleteVoucher` and gray/red + not-allowed/pointer styling for disabled state (same pattern as the row-remove icon), no Button component.

## Configurable table font size
`__common_styles_365.css`:
```css
.custom-table-wrapper {
  --voucher-table-font-size: 10px; /* one variable resizes the whole table */
}
.custom-table-wrapper,
.custom-table-wrapper * {
  font-size: var(--voucher-table-font-size) !important;
}
```
`!important` + universal selector needed because Bootstrap utility classes (`fs-5`, `.form-control`) and react-select's own classes set explicit font-sizes that wouldn't otherwise inherit. Portal-rendered content (react-select menus via `menuPortalTarget={document.body}`, `RowAttachmentModal`, the collapsed-flyout popups) renders outside this DOM subtree so it's unaffected — the selector only matches real DOM descendants.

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
