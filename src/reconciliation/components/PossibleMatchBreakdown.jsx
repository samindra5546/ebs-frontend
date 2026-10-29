// --- @reconciliation module ---
import { isGlOnlyLine } from '@reconciliation/components/BankFindingResolveModal';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * Readable names for `possibleMatchDetail.reason`. Only `voucherSplit` has
 * been seen (2026-10-28); any other reason is shown by splitting its
 * camelCase ("someNewReason" -> "Some new reason") rather than hidden.
 */
const REASON_LABEL = {
  voucherSplit: 'Voucher split'
};

/** One sentence on what a reason means, where it is known (`table` only). */
const REASON_NOTE = {
  voucherSplit:
    'One GL voucher that the bank shows as separate lines. Its legs are listed below, each with the statement line it pairs with.'
};

const reasonLabel = (reason) => {
  if (!reason) return '-';
  if (REASON_LABEL[reason]) return REASON_LABEL[reason];
  const words = String(reason)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const formatAmount = (value) =>
  value === null || value === undefined || value === ''
    ? '-'
    : amountFormatter(value);

/** Same theme-neutral table look as the paired Match / Mismatched tables. */
const TABLE_STYLE = {
  '--bs-table-bg': 'transparent',
  color: 'var(--table-body-text)'
};
/**
 * Left-aligned inline: the app's global `th` styles centre headings, which
 * left them out of line with their values.
 */
const HEAD_CELL_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, var(--card-bg))',
  color: 'var(--text-main)',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  textAlign: 'left'
};
/** The leg that is this line - tinted, and badged "This line". */
const CURRENT_ROW_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--success) 12%, transparent)'
};
const CURRENT_BADGE_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--success) 25%, transparent)',
  color: 'var(--text-main)'
};
const RULE_STYLE = { borderTop: '1px solid var(--border-color)' };
/** A long voucher scrolls inside the compact list, not the whole column. */
const COMPACT_LIST_STYLE = { maxHeight: '14rem', overflowY: 'auto' };

const ThisLineBadge = () => (
  <span className="badge rounded-pill ms-2" style={CURRENT_BADGE_STYLE}>
    This line
  </span>
);

const Fact = ({ label, children }) => (
  <div className="col-6 col-md-4">
    <div className="text-muted fs-12">{label}</div>
    <div className="fw-semibold text-break">{children ?? '-'}</div>
  </div>
);

/**
 * The voucher behind a findings line's possible match (user, 2026-10-28) -
 * from the line's own `possibleMatchDetail`, for information only: so the
 * person reconciling sees the actual voucher entry in Accounting.
 *
 *   { reason, voucherNo, voucherDate, voucherAmount, legCount,
 *     legs: [{ runLineId, amount, accountCode, particular, bankDate,
 *              bankDescription }] }
 *
 * `particular` is the leg's own description - the voucher row's Particular,
 * e.g. "Office rent Sharif plaza (3rd Floor)" - and is labelled so (user,
 * 2026-10-29; it was headed "Account Name" until then, read off a sample
 * where the two looked alike). A leg whose `runLineId` is `line` is
 * marked "This line" (on Findings - GL Side every leg is a statement line, so
 * none is). When `legs` lists fewer than `legCount`, it says so.
 *
 * Two layouts:
 *  - `table` - BankPossibleMatchModal: the voucher's facts, then a table of
 *    its legs (account no., particular, the statement line each pairs with,
 *    amount) and a total, as Voucher Details has one;
 *  - `compact` - the left column of BankManualMatchModal, trimmed to what that
 *    modal does not already show (user, 2026-10-28): just account no.,
 *    particular and amount per leg. No voucher header on a GL-side line - the GL
 *    entry box above is that voucher (its bank leg) - no per-leg statement
 *    line or date (the Suggested list on the right has them), no total (the
 *    GL entry amount and the GL total already say it). On a bank-side line the
 *    voucher is not shown anywhere else, so its header stays.
 *
 * Renders nothing without a detail. All server text renders as React text
 * nodes, never markup.
 */
const PossibleMatchBreakdown = ({ line, variant = 'table' }) => {
  const detail = line?.possibleMatchDetail ?? null;
  if (!detail) return null;

  const legs = Array.isArray(detail.legs) ? detail.legs : [];
  const legCount = typeof detail.legCount === 'number' ? detail.legCount : null;
  const legsTotal = legs.reduce((sum, leg) => {
    const amount = parseFloat(leg?.amount);
    return Number.isNaN(amount) ? sum : sum + amount;
  }, 0);
  const isThisLine = (leg) =>
    Boolean(leg?.runLineId) && String(leg.runLineId) === String(line?.id);

  const partialNote = legCount != null &&
    legs.length > 0 &&
    legs.length < legCount && (
      <p className="fs-12 text-muted mt-2 mb-0">
        Showing {legs.length} of the voucher&apos;s {legCount} legs.
      </p>
    );

  if (variant === 'compact') {
    const showVoucherHeader = !isGlOnlyLine(line);
    return (
      <div className="fs-12" data-testid="bank-possible-match-breakdown">
        <div className="d-flex justify-content-between align-items-baseline gap-2">
          <span className="fw-semibold">Voucher entry</span>
          <span className="text-muted">{reasonLabel(detail.reason)}</span>
        </div>
        {showVoucherHeader && (
          <div className="d-flex flex-wrap align-items-center gap-1 text-muted">
            {detail.voucherNo && (
              <CreatedVoucherNo
                voucherNo={detail.voucherNo}
                showLabel={false}
              />
            )}
            {[
              dateFormatter(detail.voucherDate),
              formatAmount(detail.voucherAmount)
            ]
              .filter((value) => value && value !== '-')
              .map((value) => (
                <span key={value}>· {value}</span>
              ))}
          </div>
        )}

        {legs.length ? (
          <ul className="list-unstyled m-0 mt-1" style={COMPACT_LIST_STYLE}>
            {legs.map((leg, index) => (
              <li
                key={leg?.runLineId ?? index}
                className="d-flex justify-content-between gap-2 py-1 px-1"
                style={{
                  ...RULE_STYLE,
                  ...(isThisLine(leg) ? CURRENT_ROW_STYLE : {})
                }}
                data-this-line={isThisLine(leg) || undefined}>
                <span className="d-flex gap-2 text-break">
                  <span className="text-muted text-nowrap">
                    {leg?.accountCode || '-'}
                  </span>
                  <span>
                    {leg?.particular || '-'}
                    {isThisLine(leg) && <ThisLineBadge />}
                  </span>
                </span>
                <span className="fw-semibold text-nowrap">
                  {formatAmount(leg?.amount)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-muted mt-1">
            No legs were sent for this voucher.
          </div>
        )}
        {partialNote}
      </div>
    );
  }

  return (
    <div data-testid="bank-possible-match-breakdown">
      <div className="row g-2 mx-0 mb-2">
        <Fact label="Reason">{reasonLabel(detail.reason)}</Fact>
        <Fact label="Voucher No.">
          {detail.voucherNo ? (
            <CreatedVoucherNo voucherNo={detail.voucherNo} showLabel={false} />
          ) : null}
        </Fact>
        <Fact label="Voucher Date">
          {dateFormatter(detail.voucherDate) || null}
        </Fact>
        <Fact label="Voucher Amount">{formatAmount(detail.voucherAmount)}</Fact>
        <Fact label="Legs">{legCount}</Fact>
      </div>

      {REASON_NOTE[detail.reason] && (
        <p className="fs-12 text-muted mb-3">{REASON_NOTE[detail.reason]}</p>
      )}

      <div className="fw-semibold mb-2">Voucher entry</div>
      {legs.length ? (
        <div
          className="table-responsive rounded"
          style={{ border: '1px solid var(--border-color)' }}>
          <table
            className="table table-sm mb-0"
            style={TABLE_STYLE}
            data-testid="bank-possible-match-legs">
            <thead>
              <tr>
                <th style={HEAD_CELL_STYLE}>SL</th>
                <th style={HEAD_CELL_STYLE}>Account No.</th>
                <th style={HEAD_CELL_STYLE}>Particular</th>
                <th style={HEAD_CELL_STYLE}>Bank Date</th>
                <th style={HEAD_CELL_STYLE}>Bank Description</th>
                <th style={{ ...HEAD_CELL_STYLE, textAlign: 'right' }}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {legs.map((leg, index) => (
                <tr
                  key={leg?.runLineId ?? index}
                  style={isThisLine(leg) ? CURRENT_ROW_STYLE : undefined}
                  data-this-line={isThisLine(leg) || undefined}>
                  <td>{index + 1}</td>
                  <td className="text-nowrap">{leg?.accountCode || '-'}</td>
                  <td>{leg?.particular || '-'}</td>
                  <td className="text-nowrap">
                    {dateFormatter(leg?.bankDate) || '-'}
                  </td>
                  <td>
                    {leg?.bankDescription || '-'}
                    {isThisLine(leg) && <ThisLineBadge />}
                  </td>
                  <td className="text-end text-nowrap">
                    {formatAmount(leg?.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr data-testid="bank-possible-match-total">
                <td colSpan={5} className="text-end fw-bold">
                  Total
                </td>
                <td className="text-end text-nowrap fw-bold">
                  {amountFormatter(legsTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <p className="text-muted m-0">No legs were sent for this voucher.</p>
      )}
      {partialNote}
    </div>
  );
};

export default PossibleMatchBreakdown;
