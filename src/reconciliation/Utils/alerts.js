// --- third-party packages ---
import Swal from 'sweetalert2';

/**
 * Non-confirmation dialogs for the reconciliation module (see
 * `confirmations.js` for the ask-before-acting ones).
 */

/**
 * Reports a failed reconciliation run.
 *
 * A dialog rather than a toast because these messages are instructions, not
 * labels - the real one runs to three sentences and names the screen to go fix
 * it on ("no chart of account is marked with the SupplierPayable or
 * CustomerSettlement role. Mark it on the voucher type configuration, then run
 * again."). A toast truncates that into uselessness and then disappears.
 *
 * The backend string goes in `text`, NEVER `html`. It is server-controlled
 * content, and Swal renders `html` as markup - so `html` here would be a
 * stored-XSS sink the moment any of that text is attacker-influenced. `text`
 * is escaped, and these messages carry no markup worth rendering anyway.
 */
export const runFailureAlert = ({ message } = {}) =>
  Swal.fire({
    title: 'Reconciliation cannot run',
    text:
      message ||
      'The reconciliation could not be started. Please try again, or contact support if it keeps failing.',
    icon: 'error',
    confirmButtonText: 'OK'
  });
