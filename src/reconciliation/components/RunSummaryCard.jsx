// --- third-party packages ---
import { Button, OverlayTrigger, Popover } from 'react-bootstrap';
import { MdInfoOutline } from 'react-icons/md';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * What a reconciliation run reported, dry or committed.
 *
 * Both runs return the SAME body - `isDryRun` and whether
 * `reconciliationRunId` is a real id are the only things that separate them -
 * so one card renders both and says plainly which it is looking at. A dry run
 * that reads like a committed one is the failure mode worth designing against
 * here: the numbers are identical, only the consequence differs.
 */

/** A committed run's id; a dry run reports the empty Guid instead. */
const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

/**
 * The run's id, whichever shape it arrived in.
 *
 * `ReconciliationRun/Run` calls it `reconciliationRunId`; the stored record
 * that `ReconciliationRun/Get/{id}` returns calls it `id`. Same value, two
 * names, and this card renders both.
 */
export const runIdOf = (summary) => {
  const id = summary?.reconciliationRunId ?? summary?.id ?? null;
  return id && id !== EMPTY_GUID ? id : null;
};

export const hasStoredRun = (summary) => Boolean(runIdOf(summary));

/**
 * The headline counts, in the two families they belong to.
 *
 * `accent` picks the left border only - NOT a fill. A solid `var(--info)` /
 * `var(--danger)` panel with white text on it is exactly the trap CLAUDE.md
 * documents for `--primary`/`--secondary`: themeMap gives `--info` a mid grey
 * (#828690) and `--warning` a 25%-alpha tint in the dark variant, so white on
 * either fails. An accent bar carries the same grouping with the text left on
 * the card background, where it is readable in both modes.
 */
const STAT_GROUPS = [
  {
    title: 'Purchase',
    accent: 'var(--info)',
    stats: [
      { key: 'purchaseTickets', label: 'Purchase Tickets' },
      { key: 'matchedPurchaseTickets', label: 'Matched Tickets' },
      { key: 'findingsInPurchaseTickets', label: 'Findings In Tickets' }
    ]
  },
  {
    title: 'Refund',
    accent: 'var(--danger)',
    stats: [
      { key: 'refundTickets', label: 'Refund Tickets' },
      { key: 'matchedRefundTickets', label: 'Matched Refund Tickets' },
      { key: 'findingsInRefundTickets', label: 'Findings In Refund Tickets' }
    ]
  }
];

/**
 * The money, as two mirrored tables.
 *
 * `supplier` in the label is replaced with the supplier's own name at render
 * time - "Selling Price" alone does not say whose, and the whole point of the
 * pairing is supplier-said versus portal-said.
 */
const AMOUNT_TABLES = [
  {
    title: 'Purchase',
    rows: [
      { key: 'supplierPurchaseAmount', label: '{supplier} Selling Price' },
      { key: 'customerSaleAmount', label: 'Portal Selling Price' },
      {
        key: 'matchedSupplierPurchaseAmount',
        label: '{supplier} Matched Selling Price'
      },
      {
        key: 'matchedCustomerSaleAmount',
        label: 'Portal Matched Selling Price'
      },
      { key: 'purchaseProfitLoss', label: 'Profit-Loss', isProfitLoss: true }
    ]
  },
  {
    title: 'Refund',
    rows: [
      { key: 'supplierRefundAmount', label: '{supplier} Refund Price' },
      { key: 'customerRefundAmount', label: 'Portal Refund Price' },
      {
        key: 'matchedSupplierRefundAmount',
        label: '{supplier} Matched Refund Price'
      },
      {
        key: 'matchedCustomerRefundAmount',
        label: 'Portal Matched Refund Price'
      },
      { key: 'refundProfitLoss', label: 'Profit-Loss', isProfitLoss: true }
    ]
  }
];

/** Everything the run reports that is not a headline or an amount. */
const DETAIL_ROWS = [
  { key: 'statementLinesRead', label: 'Statement Lines Read' },
  { key: 'totalLines', label: 'Total Lines' },
  { key: 'portalTicketsFound', label: 'Portal Tickets Found' },
  { key: 'alreadyConfirmedSkipped', label: 'Already Confirmed (skipped)' },
  { key: 'resolutionsCarriedForward', label: 'Resolutions Carried Forward' },
  { key: 'supersededRuns', label: 'Superseded Runs' },
  { key: 'supersededLines', label: 'Superseded Lines' },
  { key: 'profitLossUnknownCount', label: 'Profit-Loss Unknown' },
  { key: 'settlementMissingCount', label: 'Settlement Missing' }
];

/**
 * A count, or a dash.
 *
 * `?? '-'` rather than `|| '-'`: 0 is a real answer throughout this response
 * ("nothing was skipped"), and `||` would hide every one of them.
 */
const renderCount = (value) =>
  typeof value === 'number' ? value.toLocaleString() : (value ?? '-');

const runModeInfo = (
  <Popover>
    <Popover.Header as="h6">Dry run vs Run Reconciliation</Popover.Header>
    <Popover.Body className="fs-12">
      <p className="mb-2">
        <span className="fw-bold">Dry Run</span> matches the statement against
        the portal and reports what it found. Nothing is written - no run is
        stored, and no line is marked. Safe to repeat as often as you like.
      </p>
      <p className="mb-0">
        <span className="fw-bold">Run Reconciliation</span> does the same work
        and then commits it: the run and all of its lines are saved to the
        database and given a Run ID you can come back to.
      </p>
    </Popover.Body>
  </Popover>
);

const RunSummaryCard = ({
  summary,
  supplierLabel,
  extraFacts,
  onDismiss,
  // Default suits OTA Reconciliation, where the card follows other content.
  // Run Details renders it first inside a card body and wants no top margin.
  className = 'mt-4 p-3'
}) => {
  if (!summary) return null;

  /**
   * A stored run record carries no `isDryRun` at all - it would not be in the
   * database if it had been a dry run - so the flag is only trusted when it is
   * actually present, and inferred from the id otherwise. Reading
   * `!== false` alone would have branded every Run History record a dry run.
   */
  const isDryRun = summary?.isDryRun ?? !hasStoredRun(summary);
  const supplierName = supplierLabel || summary?.supplierCode || 'Supplier';

  const dateRange = [summary?.issueDateFrom, summary?.issueDateTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  const warnings = Array.isArray(summary?.warnings)
    ? summary.warnings
    : summary?.warnings
      ? [summary.warnings]
      : [];

  return (
    <div
      className={className}
      style={{
        border: '1px solid var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
            <h5 className="mb-0">Summary At A Glance</h5>

            {/* Bootstrap's compile-time contextual backgrounds, not the
                themeMap CSS variables - these two pair a known background with
                a known text colour, which is what a status badge needs. */}
            <span
              className={`badge ${isDryRun ? 'bg-warning text-dark' : 'bg-danger text-white'}`}>
              {isDryRun ? 'DRY RUN - nothing written' : 'COMMITTED - saved'}
            </span>

            <OverlayTrigger
              trigger={['hover', 'focus', 'click']}
              placement="bottom"
              overlay={runModeInfo}>
              <button
                type="button"
                className="btn border-0 bg-transparent p-0 d-inline-flex align-items-center"
                aria-label="What is the difference between a dry run and a committed run?">
                <MdInfoOutline size="1.15rem" />
              </button>
            </OverlayTrigger>
          </div>

          <div className="text-muted fs-12">
            {supplierName}
            {dateRange ? ` · ${dateRange}` : ''}
          </div>

          {/* Only a committed run has one - a dry run reports the empty Guid,
              and printing that would read as a real reference. */}
          {hasStoredRun(summary) && (
            <div className="text-muted fs-12">
              Run ID: <span className="fw-semibold">{runIdOf(summary)}</span>
            </div>
          )}
        </div>

        {onDismiss && (
          <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            onClick={onDismiss}>
            Dismiss
          </Button>
        )}
      </div>

      <div className="row g-3">
        {STAT_GROUPS.map((group) => (
          <div className="col-12 col-lg-6" key={group.title}>
            <div className="row g-2">
              {group.stats.map((stat) => (
                <div className="col-4" key={stat.key}>
                  <div
                    className="h-100 p-2 rounded"
                    style={{
                      backgroundColor: 'var(--card-bg)',
                      borderLeft: `0.25rem solid ${group.accent}`
                    }}>
                    <div className="text-muted fs-12">{stat.label}</div>
                    <div className="fs-5 fw-bold">
                      {renderCount(summary?.[stat.key])}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mt-1">
        {AMOUNT_TABLES.map((table) => (
          <div className="col-12 col-lg-6" key={table.title}>
            <div
              className="h-100 p-3 rounded"
              style={{ backgroundColor: 'var(--card-bg)' }}>
              <div className="fw-bold mb-2">{table.title}</div>

              {table.rows.map((row) => (
                <div
                  className="d-flex justify-content-between align-items-baseline gap-3 py-1"
                  key={row.key}>
                  <span className="text-muted fs-12">
                    {row.label.replace('{supplier}', supplierName)}
                  </span>
                  <span
                    className={
                      row.isProfitLoss
                        ? `fw-bold ${parseFloat(summary?.[row.key]) < 0 ? 'text-danger' : ''}`
                        : 'fw-semibold'
                    }>
                    {amountFormatter(summary?.[row.key])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        className="row g-2 mt-1 p-3 rounded"
        style={{ backgroundColor: 'var(--card-bg)' }}>
        {/* Facts the caller supplies rather than reads off the summary -
            Run History has a resolved status, a remark and a run timestamp
            that the run POST's own response never carries. First, because
            they identify the record the numbers below belong to. */}
        {(extraFacts ?? []).map((fact) => (
          <div className="col-6 col-md-4 col-xl-3" key={fact.label}>
            <div className="text-muted fs-12">{fact.label}</div>
            <div className="fw-semibold text-break">{fact.value ?? '-'}</div>
          </div>
        ))}

        {DETAIL_ROWS.map((row) => (
          <div className="col-6 col-md-4 col-xl-3" key={row.key}>
            <div className="text-muted fs-12">{row.label}</div>
            <div className="fw-semibold">{renderCount(summary?.[row.key])}</div>
          </div>
        ))}
      </div>

      {warnings.length > 0 && (
        <div className="alert alert-warning mt-3 mb-0 py-2 px-3 fs-12">
          {warnings.map((warning, index) => (
            <div key={index}>{String(warning)}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RunSummaryCard;
