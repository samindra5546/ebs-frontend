// --- other modules ---
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';

/**
 * The surrounding text colour: `btn-link`'s own is `--primary`, a light grey
 * since the 2026-07 rebrand - near-invisible on a white modal.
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
      <button
        type="button"
        className="btn btn-link p-0"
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
