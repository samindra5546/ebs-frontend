// --- third-party packages ---
import Swal from 'sweetalert2';

/**
 * Confirmations for the reconciliation module.
 *
 * Built on `sweetalert2` directly rather than reusing
 * `flight/helpers/swalConfirmations` - the copy there is a set of generic
 * prompts ("Are you sure?" / "Yes, delete it!"), and these need to name the
 * consequence in domain terms. Accounting has no equivalent module to import
 * from.
 */

/**
 * Asked before a supplier change that would discard already-selected files.
 *
 * Only worth asking when something WOULD be lost - the caller checks that
 * first, so picking a supplier on a clean form never prompts.
 */
/**
 * Asked before a COMMITTING reconciliation run.
 *
 * Not asked for a dry run - that writes nothing, so there is nothing to
 * confirm and a prompt would only train the user to click through it.
 */
export const reconciliationRunConfirmation = ({ supplierCode } = {}) =>
  Swal.fire({
    title: 'Run reconciliation?',
    text: supplierCode
      ? `This will reconcile ${supplierCode} for the selected period and write the results.`
      : 'This will reconcile the selected period and write the results.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, run it',
    cancelButtonText: 'Cancel'
  });

/**
 * Asked before starting a BANK reconciliation run from a just-uploaded
 * statement. It writes a stored run, so it asks - same rule as the OTA
 * committing run above. Names the account and period being reconciled, so
 * the dialog confirms WHAT runs rather than just "are you sure?".
 */
export const bankReconciliationRunConfirmation = ({
  bankAccountLabel,
  periodLabel
} = {}) =>
  Swal.fire({
    title: 'Run bank reconciliation?',
    text: `This will reconcile ${bankAccountLabel || 'the selected bank account'}${periodLabel ? ` for ${periodLabel}` : ''} against the general ledger and save the run.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, run it',
    cancelButtonText: 'Cancel'
  });

/**
 * Asked before Re-Run on a draft run (2026-10-14) - the same Start, on the
 * run's own statement and period. Start replaces earlier draft runs of the
 * account (`replacedDraftRuns`), so this draft gives way to the new run.
 *
 * What it is for (user, 2026-10-14): after creating vouchers and resolving
 * lines, re-run to see whether everything now matches and the difference is
 * 0 - so it is never blocked by vouchers already posted.
 */
export const bankReconciliationRerunConfirmation = ({
  bankAccountLabel,
  periodLabel
} = {}) =>
  Swal.fire({
    title: 'Re-run bank reconciliation?',
    text: `This runs the reconciliation again for ${bankAccountLabel || 'this bank account'}${periodLabel ? ` for ${periodLabel}` : ''}, to check whether the vouchers and resolutions made so far settle every line and bring the difference to 0. The new run replaces this draft.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, re-run it',
    cancelButtonText: 'Cancel'
  });

/**
 * Asked before withdrawing an uploaded statement.
 *
 * `Cancel` is a DELETE, so this is not recoverable from the UI - the file has
 * to be uploaded again.
 */
export const cancelUploadConfirmation = ({ fileName } = {}) =>
  Swal.fire({
    title: 'Remove this statement?',
    text: fileName
      ? `"${fileName}" will be withdrawn. Uploading it again is the only way back.`
      : 'The statement will be withdrawn. Uploading it again is the only way back.',
    icon: 'warning',
    iconColor: '#d33',
    showCancelButton: true,
    confirmButtonText: 'Yes, remove it',
    cancelButtonText: 'Keep it'
  });

export const supplierChangeConfirmation = () =>
  Swal.fire({
    title: 'Change supplier?',
    text: 'The statement files you have selected will be removed. A statement belongs to the supplier it was uploaded for, so it cannot carry over.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, change supplier',
    cancelButtonText: 'Keep current supplier'
  });

const monthsLabel = (count) => `${count} month${count === 1 ? '' : 's'}`;

/**
 * Asked before the PUT on Bank Reconciliation's matching settings.
 *
 * Names the values being sent, so the dialog confirms WHAT changes rather
 * than just "are you sure?". Called after validation, so both are numbers.
 */
export const matchingSettingsUpdateConfirmation = ({
  monthsBackward,
  monthsForward
} = {}) =>
  Swal.fire({
    title: 'Update matching settings?',
    text: `GL lookup will be set to ${monthsLabel(monthsBackward)} backward and ${monthsLabel(monthsForward)} forward.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, update',
    cancelButtonText: 'Cancel'
  });
