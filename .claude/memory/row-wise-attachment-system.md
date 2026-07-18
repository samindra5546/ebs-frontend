# Row-Wise Attachment System (Batch + Single Voucher, current design)

Supersedes the tile-grid / single-fileKey-per-row parts of [[batch-voucher-drcr-redesign]] — that file's "Attachment system" section describes an earlier iteration. This file is the current, shared architecture used by **both** batch voucher (`Voucher365.jsx`) and single voucher (`Journals/EntryRow.jsx`).

## Files
- `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js` — `buildAttachmentFileKey`, `buildAttachmentsPayload` (exported, shared), `mapTransactionsForApi` (batch), `journalDetailSingleRow`/`singleTransaction` row defaults (`attachment: []`, `deletedAttachmentIds: []`)
- `src/accounting/components/GLmodule/Helpers365/MultiVoucherAttachment.jsx` — the per-row attachment UI (mixed existing/new list)
- `src/accounting/components/GLmodule/Helpers365/AttachmentTile.jsx` — one table `<tr>` per attachment
- `src/accounting/components/common/useAttachmentPreview.js` / `AttachmentPreviewModal.jsx` — shared preview/download logic (url-based)
- `src/accounting/components/GLmodule/Helpers365/RowAttachmentModal.jsx` — modal wrapper, forwards `deletedIdsName`
- `src/accounting/components/GLmodule/Voucher365.jsx` — batch: `ROW_SHARED_FIELD_KEYS`, badge count, modal invocation
- `src/accounting/components/GLmodule/Journals/hooks/useJournalForm.js` — single: edit-mode hydration (`mapExistingAttachments`)
- `src/accounting/components/GLmodule/Journals/hooks/useVoucherSubmit.js` — single: submit payload
- `src/accounting/components/GLmodule/MultiVoucher365.jsx` — batch: `collectRowFiles`, submit payload
- Sample payloads: `src/accounting/components/GLmodule/Journals/SingleUpdate.json`, `.../BatchSubmit.json`

## Data shape — one mixed array per row
`row.attachment` holds BOTH kinds in one array:
```js
// existing / server-sourced — no File object
{ isExisting: true, id, url, isIgnore }

// new / locally picked
{ isExisting: false, file: File, name, size, ext, isIgnore }
```
`row.deletedAttachmentIds: []` — ids of existing attachments removed during this edit session. Deletion is **always deferred** — no immediate delete API call exists anywhere in this codebase. Removing an existing tile just splices it out of `attachment` and pushes its `id` here; the id is only sent to the backend on the next submit.

## UI is a table, not a tile grid — explicit user correction
Was originally built as a grid of ~6rem square tiles (icon + 2-line-clamped name + size). User feedback: "looks confused... better to keep all the information visible... may look like a table." Rebuilt as an actual `<table>` per section (Existing / New):
`icon (ext-colored bg)` | `full file name (no truncation, clickable to preview/download for existing)` | `Ex. Tax checkbox` | `delete (trash) icon`

The Ex. Tax column is gated by the **same TaxPermission check** the row table itself uses (`useAccessPermission(AccountingComponentCode.TaxPermission)` → `hasPermission`), computed inside `MultiVoucherAttachment.jsx` itself (no prop threading needed — the hook reads route/context internally). **Do not use `<PermissionWrapper componentCode={...}>` for this** — see [[permission-fallback-exceptions]], it doesn't have the same deny-by-default fallback as `useAccessPermission`.

`ExistingAttachmentRow` is a real sub-component (not an inline branch inside the shared `AttachmentTile`) specifically because `useAttachmentPreview` is a hook — calling it conditionally inside an `if` block is a Rules-of-Hooks violation.

## isIgnore is per-ATTACHMENT, not per-row — this was a real bug
Each attachment carries its **own** `isIgnore`, independent of the row's Ex. Tax checkbox. The original implementation shared **one `fileKey` per row** regardless of how many files it had, and stamped every file with the row's own `isIgnore` — so a row with 3 files could never have per-file tax-exclusion, only one shared value. Fixed by:
```js
// initialConfiguration.js — one fileKey + isIgnore per NEW attachment, never one shared entry
export const buildAttachmentFileKey = (voucherIndex, rowIndex, fileIndex) =>
  `voucher-${voucherIndex + 1}-row-${rowIndex + 1}-file-${fileIndex + 1}`;

export const buildAttachmentsPayload = (voucherIndex, rowIndex, attachment) =>
  (attachment ?? [])
    .filter((att) => !att?.isExisting)
    .map((att, fileIndex) => ({
      fileKey: buildAttachmentFileKey(voucherIndex, rowIndex, fileIndex),
      isIgnore: !!att?.isIgnore
    }));
```
Existing attachments never get a fileKey (nothing to re-upload) and aren't part of this array — their `isIgnore` lives on the attachment record itself, not in the upload payload.

**Both submit paths use these exact same exported helpers** — `mapTransactionsForApi` (batch) and `useVoucherSubmit.js` (single) each used to hand-duplicate this logic with their own bugs; `useVoucherSubmit.js` had the identical shared-fileKey/row-isIgnore bug independently. Exporting `buildAttachmentFileKey`/`buildAttachmentsPayload` from `initialConfiguration.js` and importing them in both places closes off a third copy from ever drifting (see the divergent-duplicate-logic lesson in [[journals-split-migration]]).

`collectRowFiles` (batch, `MultiVoucher365.jsx`) and the FormData-building loop (single, `useVoucherSubmit.js`) both build the **same per-file keys** (same filter — skip `isExisting` — same index order) so the multipart `FormData` lines up with the JSON `attachments[].fileKey` values.

## deletedAttachmentIds is VOUCHER-level, not per-row — confirmed by sample payload
Per the actual submit payload (`Journals/SingleUpdate.json`), `deletedAttachmentIds` sits at the **top level of the voucher object, sibling to `transDate`** — not nested inside each row of `moduleWiseTransactionDetails`. Reasoning: attachment ids are globally unique, so the backend doesn't need them grouped by row.

Single voucher (`useVoucherSubmit.js`) builds this by flattening every row's own `deletedAttachmentIds` into one array:
```js
deletedAttachmentIds:
  data?.transactionDetailsGlobals?.flatMap((details) => details?.deletedAttachmentIds ?? []) ?? [],
```
Per-row tracking still happens in form state (that's where the UI interaction is naturally scoped — a `RowAttachmentModal` opened for one specific row) — only the final submit payload flattens it up to the voucher level.

**Batch voucher's `BatchSubmit.json` has NO `deletedAttachmentIds` anywhere** (not batch-level, not per-voucher, not per-row) — consistent with batch voucher currently being **create-only**. If/when batch-voucher editing gets built, it needs the same voucher-level (per-voucher-inside-`moduleWiseTransactions[]`) placement.

## Single-voucher edit-mode hydration (`useJournalForm.js`)
Backend returns each row's existing attachments as `{id, moduleWiseTransactionMasterId, moduleWiseTransactionDetailsId, isIgnore, fileUrl}` under a row key literally named `attachments` (plural) — mapped into the RHF row's `attachment` field (singular) via:
```js
const mapExistingAttachments = (attachments = []) =>
  (attachments ?? []).map((att) => ({
    isExisting: true,
    id: att?.id,
    url: att?.fileUrl,
    isIgnore: att?.isIgnore
  }));
```
`useAttachmentPreview.js` takes a plain `url` (not `baseUrl`+`filePath` like the older `PreviewInvoiceAttachments.jsx` convention) since this endpoint returns one full URL directly with no separate `fileName` — display name is derived from the URL's last path segment when not otherwise provided.

## ⚠️ Batch-voucher EDIT mode is unstable in this session — verify before assuming it exists
A full batch-voucher edit flow (`isEdit`/`editData` props on `MultiVoucher365.jsx`, a `MultiVoucherEdit.jsx` page, `mapTransactionsForEditApi`, `buildEditFormValues`) was built once, then **repeatedly reverted** (multiple times, by the user or a linter, back to the create-only shape) over the course of this session. **Do not assume `MultiVoucher365.jsx` has `isEdit` support** — re-check its actual current props/state before building on top of it. The row-wise attachment components (`MultiVoucherAttachment.jsx`, `AttachmentTile.jsx`, `useAttachmentPreview.js`, `AttachmentPreviewModal.jsx`) are stable and current as described above; the *batch-edit-mode wiring* specifically is what kept getting rolled back.

## Known gap
Toggling `isIgnore` on an **existing** (already-uploaded) attachment updates form state, but there's no submission path for it yet — no per-attachment update endpoint exists in this codebase (only add-new-file-on-submit and delete-by-id-deferred-to-next-submit). Needs a backend contract decision before wiring up.
