import { IoChevronForward } from 'react-icons/io5';
import { MdWarningAmber } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { general_list_path } from '@accounting/utilities/pathName';
import { ActionTypeNames } from '@accounting/utils/constants';

/**
 * The voucher list opens on Maker Mode by default. This card is specifically
 * about vouchers waiting on a CHECKER, so it deep-links to the view that
 * actually shows them: Checker Mode / Unposted / Pending.
 *
 * Sent as `voucherListPreset` rather than reusing the page's existing
 * `batchFilters` state key - that one also LOCKS the tab switcher (it is meant
 * for drilling into one specific batch), and a user arriving from the
 * dashboard must still be free to move between tabs and filters.
 */
const CHECKER_PENDING_PRESET = {
  isChecker: true,
  isPosted: false,
  status: ActionTypeNames.Pending
};

const UnpostedVoucherAlert = ({
  title = 'Unposted Voucher',
  badgeText = 'Action Required',
  count = 0,
  isError = false
}) => {
  const navigate = useNavigate();

  const items =
    count > 0
      ? [{ id: 'management-accounts', label: 'Total Counts', count }]
      : [];

  if (isError || !items.length) return null;

  return (
    <div
      className="mb-3 p-2 p-sm-3 rounded"
      style={{
        backgroundColor: 'var(--rgba-warning-1)',
        border: '1px solid var(--rgba-warning-3)'
      }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-2 mb-2 px-1">
        <MdWarningAmber
          style={{ color: 'var(--warning-tint-text)', fontSize: '1.15rem', flexShrink: 0 }}
        />
        <span className="fw-bold">{title}</span>
        {badgeText && (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: 'var(--rgba-warning-2)',
              color: 'var(--warning-tint-text)',
              fontWeight: 600
            }}>
            {badgeText}
          </span>
        )}
      </div>

      {/* Rows */}
      <div className="d-flex flex-column gap-2">
        {items.map((item) => (
          <div
            key={item?.id ?? item?.label}
            className="d-flex align-items-center justify-content-between flex-wrap gap-2 rounded px-3 py-2"
            style={{ backgroundColor: 'var(--card-bg, #ffffff)' }}>
            <span className="d-flex align-items-center gap-2">
              <span className="fw-semibold">{item?.label}</span>
              <span
                className="badge rounded-pill"
                style={{
                  backgroundColor: 'var(--warning-tint-text)',
                  color: 'var(--warning-tint-text-on)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  padding: '0.3rem 0.65rem'
                }}>
                {item?.count}
              </span>
            </span>
            <button
              type="button"
              className="btn btn-warning btn-sm d-inline-flex align-items-center gap-1"
              onClick={() =>
                navigate(general_list_path, {
                  state: { voucherListPreset: CHECKER_PENDING_PRESET }
                })
              }>
              Click to view <IoChevronForward />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UnpostedVoucherAlert;
