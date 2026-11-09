# Requisition create / update submit flow (2026-11-09)

`src/requisition/components/requisition-creation/RequisitionCreateOrUpdate.jsx`
(`onSubmit`) + `src/requisition/helpers/submitProgress.js`.

A save is two requests that form ONE process: the requisition
(`requisition/Add`, `Update`, or `SendForApproval`), then its attachments
(`AddRequisitionAttachments` on create, the update-attachment endpoint on edit,
multipart). The user sees one blocking progress dialog and one result.

## Flow
1. `showSubmitProgress('Saving requisition...' | 'Updating requisition...' |
   'Sending for approval...')` - spinner, no close / Escape / outside click.
2. Requisition request. **Fails** -> close dialog, `errorMessageHandler`, STAY
   on the page with the data (nothing was saved), buttons re-enabled.
3. Only if there are new files (or, on edit, removed ones): title
   "Uploading attachments...", spinner becomes a live % bar fed by the
   attachment hooks' `onUploadProgress` (`uploadPercent(event)`).
   **Fails** -> close dialog, a warning Swal ("Requisition saved, attachments
   not uploaded" + the server message) that waits for "Go to dashboard", then
   navigate. Staying would invite a duplicate save, because the requisition
   already exists. A create response with no id is reported the same way.
4. Success -> close dialog, ONE toast ("Requisition created successfully with
   2 attachments" / "...updated..." / "...sent for approval"), reset, back to
   the dashboard list it came from (`useReturnToDashboard`).

## Replaced behaviour (do not reintroduce)
- A toast per request; create's second toast was
  `notifySuccess('Attachment: ', message)` - the message arg was dropped.
- The update path called `handleReset(); gotoDashBoard()` twice on success.
- A failed upload flashed an error (errorMessageHandler opens its Swal 50 ms
  later, i.e. over the NEXT page) while the form navigated away.
- Edit uploads were silently skipped when `data.id` was missing; now falls back
  to the route's `requisitionId`.

## Helpers
- `submitProgress.js`: `showSubmitProgress`, `updateSubmitProgress(title,
  percent|null)`, `closeSubmitProgress`, `isSubmitProgressOpen`,
  `uploadPercent`. Imperative (not useLoadingSwal) because the title changes
  per step. Its popup carries the class `requisition-submit-progress`, and
  close/update touch ONLY that popup, so they can never close an error Swal.
  The form closes it on unmount (browser Back mid-save).
- Reuses the markup: `alertContainer` (spinner) is now exported from
  `@accounting/utils/useLoadingSwal`, `progressHtml` from
  `@accounting/utils/useUploadProgressSwal`.
- `getErrorMessage(err)` is now exported from
  `@accounting/hooks/errorMessageHandler` (the handler uses it; same text).

## Verified
eslint clean, the create page bundles. **Not run in a browser** - the dialog
steps and the % bar need a real upload to see.
