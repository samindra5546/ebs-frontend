import React from 'react';
import { MdWarningAmber } from 'react-icons/md';
import { IoChevronForward } from 'react-icons/io5';

/**
 * Amber "action required" alert listing unposted-voucher counts.
 *
 * Purely presentational — data is passed in via `items` (API-backed later).
 * Renders nothing when there are no items.
 *
 * Props:
 *   title      string  — heading (default 'Unposted Voucher')
 *   badgeText  string  — pill label next to the title (default 'Action Required')
 *   items      Array<{ id?, label, count, onView? }> — one row each
 *   onView     (item) => void — fallback row action when item.onView is absent
 */

const AMBER = {
  bg: '#fff8ec',
  border: '#ffe2a6',
  text: '#b7791f',
  badgeBg: '#ffedcc'
};

const DEFAULT_ITEMS = [
  { id: 'management-accounts', label: 'Management Accounts', count: 12 }
];

const UnpostedVoucherAlert = ({
  title = 'Unposted Voucher',
  badgeText = 'Action Required',
  items = DEFAULT_ITEMS,
  onView
}) => {
  if (!items?.length) return null;

  return (
    <div
      className="mb-3 p-2 p-sm-3 rounded"
      style={{ backgroundColor: AMBER.bg, border: `1px solid ${AMBER.border}` }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-2 mb-2 px-1">
        <MdWarningAmber
          style={{ color: AMBER.text, fontSize: '1.15rem', flexShrink: 0 }}
        />
        <span className="fw-bold">{title}</span>
        {badgeText && (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: AMBER.badgeBg,
              color: AMBER.text,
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
            <span>
              {item?.label}{' '}
              <span className="fw-bold">{item?.count}</span>
            </span>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
              onClick={() => (item?.onView ?? onView)?.(item)}>
              Click to view <IoChevronForward />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UnpostedVoucherAlert;
