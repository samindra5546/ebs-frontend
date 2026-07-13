# Journals Split Migration

`src/accounting/components/GLmodule/Journals.jsx` (single-voucher entry, ~2500 lines per `GLMODULE-BUSINESS-LOGIC.md`) has been split into `src/accounting/components/GLmodule/Journals/` (`index.jsx` + `components/` + `hooks/` + `logic/`).

## Why this needed fixing
The old monolithic `Journals.jsx` had optimizations added directly to it, separately from an already-existing `Journals/` split — the two diverged. Also, Node/Vite module resolution picks `Journals.jsx` (exact file) over `Journals/index.jsx` (directory+index) when both exist on disk, so the split was silently **inactive** in the running app even though it existed.

## What was done
- Ported every optimization from the old file into the corresponding split file: dedup'd template-save/update handlers, `checkCrDrAmount` reuse, recon-dropdown helpers extracted in `useReconDropdown.js`, Swal-handler dedup in `useVoucherSubmit.js`, safe length checks (`!x?.length` not `!(x?.length > 0)`), a UI restructure in `EntryTotals.jsx` (Total Amount row absorbs the "add row" button; Remaining Amt / Ex Remaining Amt rows commented out, not deleted, for easy revert).
- `src/accounting/pages/GLmodule/JVentry.jsx` now imports the split directly.
- Old file renamed to `Journals.old.jsx` (kept for reference, not deleted). `Journals.module.css` stays at its original path — `Journals/components/EntryTable/EntryTable.jsx` still imports it from there, don't move it.

**If asked to touch single-voucher-entry logic, work in `Journals/`** — `Journals.old.jsx` is dead/reference-only. `GLMODULE-BUSINESS-LOGIC.md`'s module map still describes `Journals.jsx` as "the big one" — that line is stale.
