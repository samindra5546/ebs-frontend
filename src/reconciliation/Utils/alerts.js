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
/**
 * `details` codes the run endpoint returns alongside `message`.
 *
 * A machine-readable reason is worth branching on where the wording of the
 * message is not - parsing the sentence would break the first time it is
 * reworded.
 */
export const RUN_FAILURE_DETAILS = {
  STATEMENT_MISSING: 'STATEMENT_MISSING'
};

const TITLE_BY_DETAILS = {
  [RUN_FAILURE_DETAILS.STATEMENT_MISSING]: 'No statement to reconcile'
};

export const runFailureAlert = ({ message, details } = {}) =>
  Swal.fire({
    title: TITLE_BY_DETAILS[details] ?? 'Reconciliation cannot run',
    text:
      message ||
      'The reconciliation could not be started. Please try again, or contact support if it keeps failing.',
    icon: 'error',
    confirmButtonText: 'OK'
  });

/**
 * One titled bullet list, built as DOM nodes.
 *
 * Each item is set through `textContent`, so a server string can never become
 * markup - the same guarantee `text` gives runFailureAlert, but for a LIST,
 * which plain `text` cannot lay out. Swal appends an HTMLElement passed as
 * `html` as-is, with no string parsing.
 */
const appendList = (container, heading, items) => {
  if (!items?.length) return;

  const title = document.createElement('div');
  title.className = 'fw-bold mt-3 mb-1';
  title.textContent = heading;

  const list = document.createElement('ul');
  list.className = 'mb-0 ps-3';
  items.forEach((item) => {
    const entry = document.createElement('li');
    entry.textContent = String(item);
    list.appendChild(entry);
  });

  container.append(title, list);
};

/**
 * An error dialog: a lead line plus titled Reasons / Warnings lists, built as
 * DOM nodes (see appendList) so server text can never become markup.
 */
const listFailureAlert = ({ title, fallback, message, failures, warnings }) => {
  const body = document.createElement('div');
  body.className = 'text-start';

  const lead = document.createElement('div');
  lead.textContent = message || fallback;
  body.appendChild(lead);

  appendList(body, failures.length > 1 ? 'Reasons' : 'Reason', failures);
  appendList(body, 'Warnings', warnings);

  return Swal.fire({
    title,
    html: body,
    icon: 'error',
    confirmButtonText: 'OK'
  });
};

/**
 * Reports a bank statement the backend refused to import.
 *
 * `BankStatementUpload/Upload` answers 400 with the REASONS in
 * `data.failures` and any `data.warnings` beside them; the top-level `message`
 * is only "The statement was not imported." - which is all a toast showed, so
 * the user never learned why (e.g. "This exact file was already imported on
 * 04 Oct 2026 as "DBBL.csv", ..."). A dialog, for the same reason as
 * runFailureAlert: these are instructions, and a toast truncates them and
 * disappears.
 */
export const bankStatementUploadFailureAlert = ({
  message,
  failures = [],
  warnings = []
} = {}) =>
  listFailureAlert({
    title: 'Statement not imported',
    fallback:
      'The statement could not be uploaded. Please try again, or contact support if it keeps failing.',
    message,
    failures,
    warnings
  });

/**
 * Reports a bank reconciliation run that would not start.
 *
 * `BankReconciliationRun/Start` documents no error shape, so this takes the
 * same `{ message, failures, warnings }` the upload's refusal uses - whatever
 * the caller could extract - and degrades to the message alone.
 */
export const bankRunFailureAlert = ({
  message,
  failures = [],
  warnings = []
} = {}) =>
  listFailureAlert({
    title: 'Reconciliation cannot run',
    fallback:
      'The reconciliation could not be started. Please try again, or contact support if it keeps failing.',
    message,
    failures,
    warnings
  });
