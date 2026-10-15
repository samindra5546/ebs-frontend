// --- third-party packages ---
import Swal from 'sweetalert2';

// --- other modules ---
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';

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

/**
 * Explains a run action that cannot be taken right now - the click handler of
 * an "unavailable" run button (Utils/runActions.js, user 2026-10-15): why, and
 * what to do about it.
 *
 * `reason` may be the backend's own text (`submitBlockedReason`,
 * `cancelBlockedReason`), so it is set through `textContent` like
 * listFailureAlert - never `html`.
 *
 * @param action the button's label ("Re-Run", "Cancel Run", ...)
 * @param reason why it cannot be taken
 * @param next   what to do instead, or null when there is nothing to do
 */
export const runActionUnavailableAlert = ({ action, reason, next }) => {
  const body = document.createElement('div');
  body.className = 'text-start';
  body.setAttribute('data-testid', 'bank-run-action-unavailable');

  const why = document.createElement('div');
  why.textContent = reason;
  body.appendChild(why);

  if (next) {
    const heading = document.createElement('div');
    heading.className = 'fw-bold mt-3 mb-1';
    heading.textContent = 'What you can do';
    const what = document.createElement('div');
    what.textContent = next;
    body.append(heading, what);
  }

  return Swal.fire({
    title: `${action} is not available`,
    html: body,
    icon: 'info',
    confirmButtonText: 'OK'
  });
};

/**
 * A copy button for a Swal body: the voucher screens' copy icon, copying
 * `text` with their "Copied" toast. Inherits the text colour - `btn-link`'s
 * own is `--primary`, a light grey since the 2026-07 rebrand.
 */
const copyButton = (text, label, caption = '') => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-link p-0 d-inline-flex align-items-center gap-1';
  button.style.color = 'inherit';
  button.title = 'Copy';
  button.setAttribute('aria-label', label);

  const icon = document.createElement('i');
  icon.className = 'fa-solid fa-copy';
  button.appendChild(icon);
  if (caption) button.append(caption);

  button.addEventListener('click', () => copyToClipboard(text));
  return button;
};

/**
 * The success dialog for vouchers a bank resolve posted (CreateVouchers, and
 * CreateVoucher once its group is accepted): each new voucher number with a
 * copy button, like the single / batch voucher screens' success popup (user,
 * 2026-10-10). Several vouchers also get "Copy all", one number per line.
 *
 * @param title    the backend's message, else the caller's fallback
 * @param vouchers `[{ voucherNo, detail? }]` - `detail` says which bank line
 *                 the voucher is for ("Row 1 · Ref. CT-FT-… · 134,880.00")
 *
 * Built as DOM nodes with `textContent`, like listFailureAlert, so a voucher
 * number or bank reference can never become markup. Long lists scroll inside
 * the dialog.
 */
export const createdVouchersAlert = ({ title, vouchers = [] }) => {
  const body = document.createElement('div');
  body.className = 'text-start';

  const list = document.createElement('div');
  list.className = 'd-flex flex-column gap-2';
  list.setAttribute('data-testid', 'bank-created-vouchers');
  Object.assign(list.style, {
    maxHeight: '18rem',
    overflowY: 'auto',
    overflowX: 'hidden'
  });

  vouchers.forEach(({ voucherNo, detail }) => {
    const row = document.createElement('div');

    const line = document.createElement('div');
    line.className = 'd-flex flex-wrap align-items-center gap-1';
    const label = document.createElement('span');
    label.textContent = 'Voucher No:';
    const number = document.createElement('span');
    number.className = 'fw-semibold';
    number.setAttribute('data-testid', 'bank-created-voucher-no');
    number.textContent = voucherNo;
    line.append(
      label,
      number,
      copyButton(String(voucherNo), `Copy voucher number ${voucherNo}`)
    );
    row.appendChild(line);

    if (detail) {
      const about = document.createElement('div');
      about.className = 'fs-12 text-muted text-break';
      about.textContent = detail;
      row.appendChild(about);
    }

    list.appendChild(row);
  });
  body.appendChild(list);

  if (vouchers.length > 1) {
    const footer = document.createElement('div');
    footer.className = 'mt-2';
    footer.appendChild(
      copyButton(
        vouchers.map(({ voucherNo }) => voucherNo).join('\n'),
        'Copy all voucher numbers',
        'Copy all'
      )
    );
    body.appendChild(footer);
  }

  return Swal.fire({
    title,
    html: body,
    icon: 'success',
    confirmButtonText: 'OK'
  });
};
