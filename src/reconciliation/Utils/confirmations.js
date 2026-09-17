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
export const supplierChangeConfirmation = () =>
  Swal.fire({
    title: 'Change supplier?',
    text: 'The statement files you have selected will be removed. A statement belongs to the supplier it was uploaded for, so it cannot carry over.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, change supplier',
    cancelButtonText: 'Keep current supplier'
  });
