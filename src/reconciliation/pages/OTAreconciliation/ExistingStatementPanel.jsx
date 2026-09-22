// --- third-party packages ---
import { MdInsertDriveFile } from 'react-icons/md';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

/**
 * The statement standing behind this supplier and period.
 *
 * Shown inline rather than as a Swal so the user can SEE which file they would
 * be reusing - a modal asking "same file or new one?" with no file name is a
 * question the user cannot actually answer. It also stays on screen, so the
 * choice is reversible without re-running the check.
 *
 * It then STAYS as the card the run is launched from: Dry Run and Run
 * Reconciliation are rendered into it as `children`, so the buttons sit next
 * to the file they will actually run against rather than up beside Check,
 * where nothing says which statement they mean.
 *
 * `children` rather than more props because every piece of state those buttons
 * need - which run is in flight, the permission, the blocked reason - already
 * lives in the page. Passing six more props down to re-assemble them here
 * would put the JSX in the wrong file.
 *
 * `statement` is one row of `StatementUpload/GetAll` (the check asks for
 * `pageSize: 1`, so it is the most recent). `totalRecords` is passed
 * separately because that row alone cannot say how many others there are.
 */

const FACTS = [
  { key: 'totalRowsRead', label: 'Rows read', isCount: true },
  { key: 'totalLinesImported', label: 'Lines imported', isCount: true },
  { key: 'totalRowsSkipped', label: 'Rows skipped', isCount: true },
  { key: 'createdDate', label: 'Uploaded', isDate: true }
];

const renderFact = (statement, { key, isDate, isCount }) => {
  const value = statement?.[key];

  if (isDate) return value ? dateFormatter(value) : 'N/A';
  // A real 0 is information here ("nothing was skipped"), so it must not fall
  // through to the placeholder - hence the typeof check, not `||`.
  if (isCount)
    return typeof value === 'number' ? value.toLocaleString() : 'N/A';

  return value || 'N/A';
};

const ExistingStatementPanel = ({
  title = 'A statement is already uploaded for this period',
  statement,
  totalRecords = 0,
  supplierLabel,
  dateRangeLabel,
  children
}) => {
  // The file block is optional, the actions are not: straight after a new
  // upload the re-check is still in flight, so there is briefly no row to
  // show - and dropping the whole card would take the run buttons with it.
  if (!statement && !children) return null;

  const dateRange = [statement?.issueDateFrom, statement?.issueDateTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  const otherCount = Math.max((totalRecords || 0) - 1, 0);

  return (
    <div
      className="mt-4 p-3"
      style={{
        border: '1px solid var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <h5 className="mb-1">{title}</h5>

      <p className="mb-3">
        <span className="fw-bold">
          {supplierLabel || statement?.supplierCode}
        </span>
        {/* The row's own dates when there is one, the form's otherwise - the
            period has to stay named even in the brief window where the
            re-check has not answered yet. */}
        {dateRange || dateRangeLabel ? (
          <span className="text-muted"> · {dateRange || dateRangeLabel}</span>
        ) : null}
      </p>

      {statement && (
        <div
          className="p-3 rounded mb-3"
          style={{ backgroundColor: 'var(--card-bg)' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <MdInsertDriveFile size="1.25rem" />
            <span className="fw-bold text-break">
              {statement?.fileName || 'Uploaded statement'}
            </span>
          </div>

          <div className="row g-2">
            {FACTS.map((fact) => (
              <div className="col-6 col-md-3" key={fact.key}>
                <div className="text-muted fs-12">{fact.label}</div>
                <div className="fw-semibold">{renderFact(statement, fact)}</div>
              </div>
            ))}
          </div>

          {/* The check only ever pulls one row, so the others are a count, not
              a list. Worth saying: "reuse the existing file" is a different
              decision when there are four of them. */}
          {otherCount > 0 && (
            <div className="text-muted fs-12 mt-2">
              {otherCount} other upload{otherCount === 1 ? '' : 's'} also cover
              this period - the reconciliation run uses whatever the server
              holds for the range, not this file alone.
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  );
};

export default ExistingStatementPanel;
