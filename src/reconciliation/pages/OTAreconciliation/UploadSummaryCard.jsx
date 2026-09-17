// --- third-party packages ---
import { Button } from 'react-bootstrap';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

/**
 * The counts, grouped the way they are read rather than the order the response
 * happens to list them: what the file contained, then each side's outcome.
 *
 * `emphasis` marks the three headline figures. Everything else is a
 * breakdown, and a breakdown that reads as loud as the total is no longer a
 * breakdown.
 */
const SUMMARY_GROUPS = [
  {
    title: 'Rows',
    emphasis: true,
    metrics: [
      { key: 'totalRowsRead', label: 'Read' },
      { key: 'totalLinesImported', label: 'Imported' },
      { key: 'totalRowsSkipped', label: 'Skipped' }
    ]
  },
  {
    title: 'BSP Tickets',
    metrics: [
      { key: 'bspTicketsImported', label: 'Imported' },
      { key: 'unmatchedBspTicketsInRange', label: 'Unmatched (in range)' },
      { key: 'bspTicketsSkippedAsDuplicate', label: 'Skipped as duplicate' }
    ]
  },
  {
    title: 'GDS Tickets',
    metrics: [
      { key: 'gdsTicketsImported', label: 'Imported' },
      { key: 'unmatchedGdsTickets', label: 'Unmatched' },
      { key: 'gdsTicketsSkippedAsDuplicate', label: 'Skipped as duplicate' }
    ]
  }
];

/**
 * A count, or a dash.
 *
 * `?? '-'` rather than `|| '-'`: a genuine 0 is a meaningful result here
 * ("nothing was skipped"), and `||` would hide it behind the placeholder.
 * Only a missing key falls through.
 */
const renderCount = (value) =>
  typeof value === 'number' ? value.toLocaleString() : (value ?? '-');

/**
 * What the last upload actually did, straight off the `upload` response.
 *
 * Shown instead of relying on the success toast alone: the toast says "Saved
 * Successfully" and disappears, while these counts are the only place the user
 * learns that, say, 214 GDS tickets went unmatched. A successful upload is not
 * the same as a complete one.
 */
const UploadSummaryCard = ({ summary, onDismiss }) => {
  if (!summary) return null;

  const dateRange = [summary?.issueDateFrom, summary?.issueDateTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  return (
    <div
      className="mt-4 p-3"
      style={{
        border: '1px dashed var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h5 className="mb-1">Upload Summary</h5>
          <div className="text-muted fs-12">
            {summary?.supplierCode ? `Supplier ${summary.supplierCode}` : ''}
            {dateRange ? ` · ${dateRange}` : ''}
          </div>
        </div>

        <Button
          type="button"
          variant="outline-secondary"
          size="sm"
          onClick={onDismiss}>
          Upload another
        </Button>
      </div>

      <div className="row g-3">
        {SUMMARY_GROUPS.map((group) => (
          <div className="col-12 col-lg-4" key={group.title}>
            <div
              className="h-100 p-3 rounded"
              style={{ backgroundColor: 'var(--card-bg)' }}>
              <div className="fw-bold mb-2">{group.title}</div>

              {group.metrics.map((metric) => (
                <div
                  className="d-flex justify-content-between align-items-baseline gap-2"
                  key={metric.key}>
                  <span className="text-muted fs-12">{metric.label}</span>
                  <span
                    className={group.emphasis ? 'fs-5 fw-bold' : 'fw-semibold'}>
                    {renderCount(summary?.[metric.key])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {summary?.statementUploadId && (
        // Kept visible so a user can quote it when querying an upload.
        <div className="text-muted fs-12 mt-2">
          Reference: {summary.statementUploadId}
        </div>
      )}
    </div>
  );
};

export default UploadSummaryCard;
