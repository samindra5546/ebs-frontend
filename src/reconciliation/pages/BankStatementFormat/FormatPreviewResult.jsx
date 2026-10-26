// --- third-party packages ---
import { forwardRef, useMemo } from 'react';
import { Button } from 'react-bootstrap';
import {
  MdCancel,
  MdCheckCircle,
  MdErrorOutline,
  MdLightbulbOutline
} from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import FormatFileGrid from './FormatFileGrid';
import {
  dateFormatHint,
  toColumnMappings,
  toGrid,
  toPreviewStats
} from './formatPreview';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/** Parsed transactions shown; the rest are counted, not drawn. */
const MAX_SAMPLE_LINES = 20;

const isScalar = (value) =>
  ['string', 'number', 'boolean'].includes(typeof value);

/** `transactionDate` -> "Transaction Date". */
const humanize = (key) =>
  String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());

const STATE_ICON = {
  matched: (
    <MdCheckCircle size={18} color="var(--success)" aria-label="found" />
  ),
  missing: <MdCancel size={18} color="var(--danger)" aria-label="not found" />,
  suggested: (
    <MdLightbulbOutline size={18} color="var(--info)" aria-label="suggestion" />
  )
};

const Quoted = ({ children }) => (
  <span className="fw-semibold">&ldquo;{children}&rdquo;</span>
);

/** The detail line beside one column, by its state. */
const MappingDetail = ({ mapping }) => {
  if (mapping.state === 'matched')
    return (
      <>
        <Quoted>{mapping.configured}</Quoted>
        {mapping.letter && (
          <span className="text-muted"> &middot; column {mapping.letter}</span>
        )}
        {mapping.sample && (
          <span className="text-muted">
            {' '}
            &middot; e.g.{' '}
            <span className="font-monospace">{mapping.sample}</span>
          </span>
        )}
      </>
    );
  if (mapping.state === 'missing')
    return (
      <>
        <Quoted>{mapping.configured}</Quoted> is not in the header row
      </>
    );
  return (
    <>
      Not set &middot; <Quoted>{mapping.suggestion}</Quoted>
      {mapping.letter && ` (column ${mapping.letter})`} looks like it
    </>
  );
};

/**
 * The outcome of the last Preview, laid out so the answer is the first thing
 * seen: the verdict and its reasons, what to check, which columns were found
 * - with one-click fixes the backend offered - and the file itself, which the
 * format can be adjusted from directly (FormatFileGrid).
 *
 * All server text renders as React text nodes, never markup.
 *
 * @param result  { ok, message, failures, warnings, data, values } - `values`
 *                are the settings the preview ran with
 * @param isStale the form has changed since this preview
 * @param values  the LIVE form values - the grid follows them
 * @param onApply (field, value) - set a form field from a suggestion / the grid
 * @param onSetHeaderRow (rowNumber)
 * @param onSelectSheet (index)
 * @param onEditOption (field) - open "More options" at that field
 */
const FormatPreviewResult = forwardRef(
  (
    {
      result,
      isStale,
      values,
      onApply,
      onSetHeaderRow,
      onSelectSheet,
      onEditOption
    },
    ref
  ) => {
    const { data: fileKindsResponse } = useGET(
      API.BANK_RECON_ENUM_FILE_KINDS,
      null,
      Boolean(result),
      ENUM_QUERY_OPTIONS
    );
    const fileKindNames = useMemo(
      () => toEnumNameMap(toEnumOptions(fileKindsResponse)),
      [fileKindsResponse]
    );

    const data = result?.data;
    const previewed = result?.values;

    const mappings = useMemo(
      () => toColumnMappings(data, previewed?.dataStartRowNumber),
      [data, previewed]
    );
    const grid = useMemo(() => toGrid(data), [data]);

    if (!result) return null;

    const { stats, money } = toPreviewStats(data);
    const hint = dateFormatHint(
      data,
      mappings,
      previewed?.dateFormats,
      previewed?.dataStartRowNumber
    );
    const shown = mappings.filter((item) => item.state !== 'unset');
    const unset = mappings.filter((item) => item.state === 'unset');
    const fileKind =
      data?.detectedFileKind !== null && data?.detectedFileKind !== undefined
        ? (fileKindNames.get(String(data.detectedFileKind)) ??
          String(data.detectedFileKind))
        : null;
    const sheetNames = Array.isArray(data?.sheetNames) ? data.sheetNames : [];
    const sampleLines = (
      Array.isArray(data?.sampleLines) ? data.sampleLines : []
    ).filter((line) => line && typeof line === 'object');
    const sampleColumns = [
      ...new Set(
        sampleLines
          .slice(0, MAX_SAMPLE_LINES)
          .flatMap((line) =>
            Object.keys(line).filter(
              (key) => isScalar(line[key]) || line[key] === null
            )
          )
      )
    ];

    return (
      <div
        ref={ref}
        // Clears the fixed app header when scrolled into view.
        style={{ scrollMarginTop: '6rem' }}
        data-testid="bank-statement-format-preview">
        {/* The verdict first, with its reasons - no scrolling to find out. */}
        <div
          className="rounded py-2 px-3"
          style={noteStyle(result.ok ? 'success' : 'danger')}
          // Focus lands here after a preview; announced as it changes.
          tabIndex={-1}
          role="status"
          data-preview-verdict
          data-testid={`bank-statement-format-preview-${result.ok ? 'passed' : 'failed'}`}>
          <div className="d-flex align-items-center gap-2 fw-bold">
            {result.ok ? (
              <MdCheckCircle size={20} color="var(--success)" />
            ) : (
              <MdErrorOutline size={20} color="var(--danger)" />
            )}
            {result.ok
              ? 'The file can be read with these settings'
              : 'The file could not be read with these settings'}
          </div>
          {result.message && <div className="mt-1">{result.message}</div>}
          {result.failures?.length > 0 && (
            <ul
              className="mb-0 mt-1 ps-4"
              data-testid="bank-statement-format-preview-failures">
              {result.failures.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          )}
          {!result.ok && !result.message && !result.failures?.length && (
            <div className="mt-1">
              The preview could not be run. Please try again.
            </div>
          )}
          {hint && (
            <div
              className="mt-2 pt-2 border-top"
              data-testid="bank-statement-format-date-hint">
              <span className="fw-semibold">Check the date format: </span>
              dates in the file look like{' '}
              <span className="font-monospace">{hint.sample}</span>
              {hint.dateFormats ? (
                <>
                  , and Date Formats is{' '}
                  <span className="font-monospace">{hint.dateFormats}</span>.
                </>
              ) : (
                ', and no Date Formats is set.'
              )}
              {/* The formats that read the file's own dates - one click. */}
              <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
                {hint.suggestions.map((format) => (
                  <Button
                    key={format}
                    type="button"
                    size="sm"
                    variant="outline-success"
                    onClick={() => onApply('dateFormats', format)}
                    data-testid={`bank-statement-format-use-date-${format}`}>
                    Use <span className="font-monospace">{format}</span>
                  </Button>
                ))}
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0"
                  onClick={() => onEditOption('dateFormats')}>
                  Edit Date Formats
                </Button>
              </div>
            </div>
          )}
        </div>

        {result.warnings?.length > 0 && (
          <div
            className="rounded py-2 px-3 mt-2"
            style={noteStyle('warning')}
            data-testid="bank-statement-format-preview-warnings">
            <div className="fw-bold">
              {result.warnings.length > 1 ? 'Warnings' : 'Warning'}
            </div>
            <ul className="mb-0 ps-4">
              {result.warnings.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {isStale && (
          <div
            className="rounded py-2 px-3 mt-2"
            style={noteStyle('info')}
            data-testid="bank-statement-format-preview-stale">
            The settings or the file have changed since this preview - preview
            again to see the effect.
          </div>
        )}

        {/* The counts that say how far the read got. */}
        <div className="d-flex flex-wrap gap-2 mt-3">
          {stats.map((stat) => (
            <span
              key={stat.key}
              className="rounded px-2 py-1 fs-12"
              style={stat.tone ? noteStyle(stat.tone) : noteStyle('secondary')}
              data-testid={`bank-statement-format-stat-${stat.key}`}>
              {stat.label}: <span className="fw-bold">{stat.value}</span>
            </span>
          ))}
          {fileKind && (
            <span
              className="rounded px-2 py-1 fs-12"
              style={noteStyle('secondary')}>
              File type: <span className="fw-bold">{fileKind}</span>
            </span>
          )}
          {data?.balanceReconciles === true && (
            <span
              className="rounded px-2 py-1 fs-12"
              style={noteStyle('success')}>
              Running balance reconciles
            </span>
          )}
          {data?.balanceReconciles === false && (
            <span
              className="rounded px-2 py-1 fs-12"
              style={noteStyle('danger')}>
              Running balance does not reconcile
            </span>
          )}
        </div>

        {money.length > 0 && (
          <div className="row g-2 mt-1">
            {money.map((item) => (
              <div className="col-6 col-md-4" key={item.key}>
                <div className="text-muted fs-12">{item.label}</div>
                <div className="fw-semibold">
                  {item.isDate
                    ? dateFormatter(item.value)
                    : amountFormatter(item.value)}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Which column each field was read from - found, missing, or a
            header the backend thinks fits. */}
        {mappings.length > 0 && (
          <div className="mt-3">
            <div className="fw-bold mb-1">Columns</div>
            <ul
              className="list-unstyled mb-0"
              data-testid="bank-statement-format-mappings">
              {shown.map((mapping) => (
                <li
                  key={mapping.key}
                  className="d-flex flex-wrap align-items-center gap-2 py-1"
                  style={{ borderBottom: '1px solid var(--border-color)' }}
                  data-testid={`bank-statement-format-mapping-${mapping.field ?? mapping.key}`}
                  data-state={mapping.state}>
                  {STATE_ICON[mapping.state]}
                  <span className="fw-semibold" style={{ minWidth: '8rem' }}>
                    {mapping.label}
                    {mapping.required && (
                      <span className="text-danger"> *</span>
                    )}
                  </span>
                  <span className="text-break flex-grow-1">
                    <MappingDetail mapping={mapping} />
                  </span>
                  {mapping.suggestion && mapping.field && (
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        mapping.state === 'missing'
                          ? 'outline-danger'
                          : 'outline-primary'
                      }
                      onClick={() =>
                        onApply(mapping.field, mapping.suggestion)
                      }>
                      Use &ldquo;{mapping.suggestion}&rdquo;
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {unset.length > 0 && (
              <div className="text-muted fs-12 mt-1">
                Not set: {unset.map((item) => item.label).join(', ')}
              </div>
            )}
          </div>
        )}

        {sheetNames.length > 1 && (
          <div className="mt-3" data-testid="bank-statement-format-sheets">
            <div className="fw-bold mb-1">Sheets</div>
            <div className="d-flex flex-wrap gap-2">
              {sheetNames.map((name, index) => (
                <Button
                  key={`${index}-${name}`}
                  type="button"
                  size="sm"
                  variant={
                    Number(values?.sheetIndex) === index
                      ? 'primary'
                      : 'outline-secondary'
                  }
                  onClick={() => onSelectSheet(index)}>
                  {name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {grid.rows.length > 0 && (
          <div className="mt-3">
            <div className="fw-bold">The file</div>
            <div className="text-muted fs-12 mb-1">
              Click a row number to make it the header row, or a header to map
              it to a column.
            </div>
            <FormatFileGrid
              grid={grid}
              values={values}
              onSetHeaderRow={onSetHeaderRow}
              onMapHeader={onApply}
            />
          </div>
        )}

        {sampleLines.length > 0 && sampleColumns.length > 0 && (
          <div className="mt-3">
            <div className="fw-bold mb-1">
              Transactions read
              {sampleLines.length > MAX_SAMPLE_LINES && (
                <span className="text-muted fw-normal fs-12 ms-2">
                  first {MAX_SAMPLE_LINES} of {sampleLines.length}
                </span>
              )}
            </div>
            <div style={{ maxHeight: '18rem', overflow: 'auto' }}>
              <table
                className="table table-sm table-bordered mb-0 fs-12"
                data-testid="bank-statement-format-sample-lines">
                <thead>
                  <tr>
                    {sampleColumns.map((column) => (
                      <th key={column}>{humanize(column)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sampleLines.slice(0, MAX_SAMPLE_LINES).map((line, index) => (
                    <tr key={index}>
                      {sampleColumns.map((column) => (
                        <td key={column}>
                          {isScalar(line[column]) ? String(line[column]) : ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }
);

FormatPreviewResult.displayName = 'FormatPreviewResult';

export default FormatPreviewResult;
