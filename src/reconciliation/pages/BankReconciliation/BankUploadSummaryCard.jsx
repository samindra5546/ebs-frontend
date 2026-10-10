// --- third-party packages ---
import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { FaPlay } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * Keys of the upload result DTO. Swagger gives the response no schema;
 * confirmed against real responses on 2026-10-04 - a success (201, "Saved
 * Successfully.", `imported: true`) and a refusal (400, `imported: false`)
 * carry the same body. Every field it has is shown: these tiles, the file
 * name / kind / period in the subtitle, `bankStatementUploadId` as the
 * reference, and `warnings` below. (`failures` only ever appears on a refusal,
 * which never reaches this card; `bankCode` is already in the account label.)
 *
 * Each tile renders only when its key is present, so a change of shape
 * degrades to fewer tiles rather than a card of dashes.
 *
 * Counts first, then money - four to a row on wide screens.
 */
const SUMMARY_METRICS = [
  { key: 'totalRowsRead', label: 'Rows Read', isCount: true },
  { key: 'totalLinesImported', label: 'Lines Imported', isCount: true },
  { key: 'totalRowsSkipped', label: 'Rows Skipped', isCount: true },
  { key: 'linesWithReference', label: 'Lines With Reference', isCount: true },
  { key: 'openingBalance', label: 'Opening Balance' },
  { key: 'closingBalance', label: 'Closing Balance' },
  { key: 'totalDebit', label: 'Total Debit' },
  { key: 'totalCredit', label: 'Total Credit' }
];

/**
 * `?? '-'` rather than `|| '-'` for counts: a genuine 0 ("nothing skipped") is
 * a result, not a missing value. Balances arrive as strings ("7762014.02000").
 */
const renderMetric = (value, isCount) => {
  if (value === null || value === undefined || value === '') return '-';
  if (isCount)
    return typeof value === 'number' ? value.toLocaleString() : value;
  return amountFormatter(value);
};

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/** The stored upload's id, under either name the backend uses for it. */
const uploadIdOf = (summary) =>
  summary?.id ?? summary?.bankStatementUploadId ?? null;

/**
 * What the last bank statement upload reported - shown so the import counts
 * outlive the success toast.
 */
/**
 * `onRun` adds the Run Reconciliation button - the next step once a statement
 * is in. It is offered only for a statement that actually imported and has an
 * id to run against, and hidden once `hasRun` (the result shows below the
 * card), so one upload is not run twice by a second click.
 */
const BankUploadSummaryCard = ({
  summary,
  bankAccountLabel,
  onDismiss,
  onRun,
  running = false,
  hasRun = false
}) => {
  const navigate = useNavigate();

  /**
   * `detectedFileKind` names how the backend actually READ the file, which is
   * not always what its extension says - City Bank's `.xls` is an HTML table.
   * Worth showing beside the file name: it is the first thing to check when an
   * import's figures look wrong. Same cached lookup as Bank Uploaded's column.
   */
  const { data: fileKindsResponse } = useGET(
    API.BANK_RECON_ENUM_FILE_KINDS,
    null,
    Boolean(summary),
    ENUM_QUERY_OPTIONS
  );

  const fileKindNames = useMemo(
    () => toEnumNameMap(toEnumOptions(fileKindsResponse)),
    [fileKindsResponse]
  );

  if (!summary) return null;

  const dateRange = [summary?.statementDateFrom, summary?.statementDateTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  const metrics = SUMMARY_METRICS.filter(
    (metric) => summary?.[metric.key] !== undefined
  );

  const uploadId = uploadIdOf(summary);

  // An import can succeed AND carry warnings - shown here, since the success
  // toast never mentions them.
  const warnings = Array.isArray(summary?.warnings)
    ? summary.warnings.filter(Boolean)
    : [];

  return (
    <div
      className="mt-4 p-3"
      style={{
        border: '1px dashed var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h5 className="mb-1">Upload Summary</h5>
          <div className="text-muted fs-12">
            {[
              [
                summary?.fileName,
                // Only once the enum has named it - a bare "(4)" means nothing.
                fileKindNames.get(String(summary?.detectedFileKind))
                  ? `(${fileKindNames.get(String(summary?.detectedFileKind))})`
                  : ''
              ]
                .filter(Boolean)
                .join(' '),
              bankAccountLabel,
              dateRange
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {onRun && uploadId && summary?.imported !== false && !hasRun && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={running}
              onClick={onRun}
              title="Reconcile this statement against the general ledger and save the run">
              <FaPlay className="me-2" size="0.75em" />
              {running ? 'Running...' : 'Run Reconciliation'}
            </Button>
          )}
          {uploadId && (
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              onClick={() =>
                // Absolute: reconciliation routes mount at `path: ''`. The
                // summary travels as router state so the details page can
                // show the header without a second request.
                navigate(`/bank-uploaded/${uploadId}/details`, {
                  state: { upload: summary }
                })
              }>
              View Imported Lines
            </Button>
          )}
          {/* <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            onClick={onDismiss}>
            Upload another
          </Button> */}
        </div>
      </div>

      {metrics.length > 0 && (
        <div className="row g-3">
          {metrics.map((metric) => (
            <div className="col-6 col-lg-3" key={metric.key}>
              <div
                className="h-100 p-3 rounded"
                style={{ backgroundColor: 'var(--card-bg)' }}>
                <div className="text-muted fs-12">{metric.label}</div>
                <div className="fs-5 fw-bold">
                  {renderMetric(summary?.[metric.key], metric.isCount)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="mt-3">
          <div className="fw-bold text-warning mb-1">
            {warnings.length > 1 ? 'Warnings' : 'Warning'}
          </div>
          <ul className="mb-0 ps-3 fs-12">
            {warnings.map((warning, index) => (
              // Server text, rendered as a React text node - never as markup.
              <li key={index}>{String(warning)}</li>
            ))}
          </ul>
        </div>
      )}

      {uploadId && (
        // Kept visible so a user can quote it when querying an upload.
        <div className="text-muted fs-12 mt-2">Reference: {uploadId}</div>
      )}
    </div>
  );
};

export default BankUploadSummaryCard;
