// --- other modules ---
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';

// --- local ---
import styles from './IconButton.module.css';

/**
 * The surrounding text colour, so the icon reads like the number beside it
 * (`btn-link`'s own was `--primary`, a light grey since the 2026-07 rebrand -
 * near-invisible on a white modal).
 */
const COPY_BUTTON_STYLE = { color: 'inherit', lineHeight: 1 };

/**
 * "Voucher No: 2445-09-26-JE-100" with a copy button - the voucher a resolve
 * just posted, shown inside a resolve modal so the user can copy it (user,
 * 2026-10-10). Same copy icon and "Copied" toast as the voucher screens'
 * success popup (useVoucherSubmit.js / MultiVoucher365.jsx). The number is a
 * text node, never markup. Renders nothing without a number.
 *
 * `showLabel={false}` drops the "Voucher No:" prefix - for a table column,
 * whose header already says it.
 */
const CreatedVoucherNo = ({ voucherNo, className = '', showLabel = true }) => {
  if (!voucherNo) return null;

  return (
    <span className={`d-inline-flex align-items-center gap-1 ${className}`}>
      {showLabel && 'Voucher No:'}
      <span className="fw-semibold" data-testid="bank-created-voucher-no">
        {voucherNo}
      </span>
      {/* A plain button with the shared icon-button class, not `.btn btn-link`:
          the app forces `.btn` to 2.5rem tall, which made this 33px and
          stretched every line it sat in (2026-10-28). */}
      <button
        type="button"
        className={styles.iconButton}
        style={COPY_BUTTON_STYLE}
        title="Copy"
        aria-label={`Copy voucher number ${voucherNo}`}
        onClick={() => copyToClipboard(String(voucherNo))}>
        <i className="fa-solid fa-copy" />
      </button>
    </span>
  );
};

export default CreatedVoucherNo;
