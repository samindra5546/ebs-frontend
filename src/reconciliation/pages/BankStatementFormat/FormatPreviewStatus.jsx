// --- third-party packages ---
import { useMemo } from 'react';
import { Button, Form } from 'react-bootstrap';
import {
  MdCancel,
  MdCheckCircle,
  MdErrorOutline,
  MdLightbulbOutline,
  MdSync
} from 'react-icons/md';

// --- @reconciliation module ---
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- other modules ---
// Fed the "Statement" figures - not rendered since 2026-10-27, see below.
// import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
// import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  toColumnMappings,
  toDateFormatState,
  toPreviewStats
} from './formatPreview';
import { CSV_DELIMITER_OPTIONS } from './formatSettings';

const STATE_ICON = {
  matched: (
    <MdCheckCircle size={18} color="var(--success)" aria-label="found" />
  ),
  missing: <MdCancel size={18} color="var(--danger)" aria-label="not found" />,
  pending: (
    <MdSync size={18} color="var(--info)" aria-label="preview to check" />
  ),
  suggested: (
    <MdLightbulbOutline size={18} color="var(--info)" aria-label="suggestion" />
  ),
  unset: <MdCancel size={18} color="var(--danger)" aria-label="not mapped" />
};

const PANEL_STYLE = { border: '1px solid var(--border-color)' };
const ROW_STYLE = { borderBottom: '1px solid var(--border-color)' };

const isBlank = (value) =>
  value === null || value === undefined || value === '';

const Quoted = ({ children }) => (
  <span className="fw-semibold">&ldquo;{children}&rdquo;</span>
);

const PanelTitle = ({ children, note }) => (
  <div className="mb-1">
    <span className="fw-bold">{children}</span>
    {note && <span className="text-muted fs-12 ms-2">{note}</span>}
  </div>
);

/** The detail line beside one column, by its state. */
const MappingDetail = ({ mapping }) => {
  switch (mapping.state) {
    case 'matched':
      return (
        <>
          <Quoted>{mapping.current}</Quoted>
          {mapping.letter && (
            <span className="text-muted">
              {' '}
              &middot; column {mapping.letter}
            </span>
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
    case 'missing':
      return (
        <>
          <Quoted>{mapping.current}</Quoted> is not in the header row
        </>
      );
    case 'pending':
      return (
        <>
          <Quoted>{mapping.current}</Quoted>
          <span className="text-muted"> &middot; preview to check</span>
        </>
      );
    case 'suggested':
      return (
        <>
          Not mapped &middot; <Quoted>{mapping.suggestion}</Quoted>
          {mapping.letter && ` (column ${mapping.letter})`} looks like it
        </>
      );
    default:
      return (
        <span className="text-muted">
          Not mapped - pick its header in the file
        </span>
      );
  }
};

/**
 * `dateFormat` from the preview (user, 2026-10-27):
 *  - read one way: shown, and passed in the payload with no choice to make;
 *  - ambiguous: the suggestions as a required choice - Save waits for it;
 *  - nothing reads the dates: said so, with the file's own values.
 */
const DateFormatPanel = ({ state, onPick }) => {
  if (!state) return null;
  const { ambiguous, suggestions, current, chosen, needsPick } = state;
  const checked = state.sampled > 0 ? `${state.sampled} dates checked` : null;
  const example = chosen ?? suggestions[0] ?? null;

  if (ambiguous)
    return (
      <div
        className="rounded py-2 px-3 mt-2"
        style={noteStyle(needsPick ? 'warning' : 'success')}
        data-testid="bank-statement-format-date-choice"
        data-state={needsPick ? 'needs-pick' : 'picked'}>
        <div className="d-flex align-items-center gap-2 fw-bold">
          {needsPick ? (
            <MdErrorOutline size={18} color="var(--warning)" />
          ) : (
            <MdCheckCircle size={18} color="var(--success)" />
          )}
          How are the dates written?
          <span className="text-danger">*</span>
        </div>
        <div className="fs-12 mb-1">
          The dates in this file read more than one way - pick the one this bank
          uses.
          {checked && <span className="text-muted"> ({checked})</span>}
        </div>
        <div role="radiogroup" aria-label="Date format">
          {suggestions.map((item) => (
            <Form.Check
              key={item.format}
              type="radio"
              id={`bank-statement-format-date-${item.format}`}
              name="bank-statement-format-date-format"
              checked={current === item.format}
              onChange={() => onPick(item.format)}
              data-testid={`bank-statement-format-date-option-${item.format}`}
              label={
                <>
                  <span className="font-monospace fw-semibold">
                    {item.format}
                  </span>
                  {item.reads && (
                    <span className="text-muted">
                      {' '}
                      - <span className="font-monospace">
                        {item.reads}
                      </span>{' '}
                      reads as {item.readsAs}
                    </span>
                  )}
                </>
              }
            />
          ))}
        </div>
      </div>
    );

  if (!current)
    return (
      <div
        className="rounded py-2 px-3 mt-2"
        style={noteStyle('danger')}
        data-testid="bank-statement-format-date-unread">
        <div className="fw-bold">No date format reads the dates</div>
        {state.sampleValues.length > 0 && (
          <div className="fs-12">
            They look like{' '}
            <span className="font-monospace">
              {state.sampleValues.slice(0, 3).join(', ')}
            </span>
            . Check that Date is mapped to the right column.
          </div>
        )}
      </div>
    );

  return (
    <div
      className="d-flex align-items-start gap-2 mt-2 rounded py-2 px-3"
      style={PANEL_STYLE}
      data-testid="bank-statement-format-date-auto">
      <MdCheckCircle
        size={18}
        color="var(--success)"
        className="flex-shrink-0 mt-1"
      />
      <div>
        <span className="fw-semibold">Dates read as </span>
        <span className="font-monospace fw-semibold">{current}</span>
        {example?.reads && example?.format === current && (
          <span className="text-muted">
            {' '}
            &middot; <span className="font-monospace">
              {example.reads}
            </span>{' '}
            &rarr; {example.readsAs}
          </span>
        )}
        {checked && <div className="text-muted fs-12">{checked}</div>}
      </div>
    </div>
  );
};

const delimiterName = (value) =>
  CSV_DELIMITER_OPTIONS.find((option) => option.id === value)?.name ?? (
    <span className="font-monospace">&ldquo;{value}&rdquo;</span>
  );

/** `csvRepair` has no published shape - shown as whatever it is. */
const displayValue = (value) => {
  if (isBlank(value)) return <span className="text-muted">Not set</span>;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

const SettingRow = ({ label, testId, children }) => (
  <div
    className="d-flex justify-content-between gap-3 py-1"
    style={ROW_STYLE}
    data-testid={testId}>
    <span className="text-muted">{label}</span>
    <span className="fw-semibold text-end text-break">{children}</span>
  </div>
);

/**
 * How the file was read - read-only (user, 2026-10-27). Header and data rows
 * change from the grid; the CSV settings and the row order are what the
 * backend read with. Row order gets a switch only while the backend does
 * not report one - nothing else on screen could set it.
 */
const FileSettingsPanel = ({ data, values, isCsv, onSetNewestFirst }) => {
  const reportsRowOrder = typeof data?.isNewestFirst === 'boolean';
  const sheetNames = Array.isArray(data?.sheetNames) ? data.sheetNames : [];
  const sheetName = sheetNames[Number(values?.sheetIndex) || 0];
  const csvValue = (key) =>
    data?.[key] !== undefined ? data[key] : values?.[key];

  return (
    <div className="mt-3" data-testid="bank-statement-format-read-settings">
      <PanelTitle note="from the file">Read with</PanelTitle>
      <div className="fs-12">
        <SettingRow label="Header row" testId="read-setting-header-row">
          {displayValue(values?.headerRowNumber)}
        </SettingRow>
        <SettingRow label="Data starts at row" testId="read-setting-data-row">
          {displayValue(values?.dataStartRowNumber)}
        </SettingRow>
        {sheetName && (
          <SettingRow label="Sheet" testId="read-setting-sheet">
            {sheetName}
          </SettingRow>
        )}
        <SettingRow label="Row order" testId="read-setting-row-order">
          {reportsRowOrder ? (
            values?.isNewestFirst ? (
              'Newest first'
            ) : (
              'Oldest first'
            )
          ) : (
            <Form.Check
              type="switch"
              id="bank-statement-format-newest-first"
              className="mb-0 fw-normal"
              label="Newest first"
              checked={values?.isNewestFirst === true}
              onChange={(event) => onSetNewestFirst(event.target.checked)}
            />
          )}
        </SettingRow>
        {isCsv && (
          <>
            <SettingRow label="Delimiter" testId="read-setting-csvDelimiter">
              {isBlank(csvValue('csvDelimiter'))
                ? displayValue(null)
                : delimiterName(csvValue('csvDelimiter'))}
            </SettingRow>
            <SettingRow
              label="Head column count"
              testId="read-setting-csvHeadColumnCount">
              {displayValue(csvValue('csvHeadColumnCount'))}
            </SettingRow>
            <SettingRow
              label="Tail column count"
              testId="read-setting-csvTailColumnCount">
              {displayValue(csvValue('csvTailColumnCount'))}
            </SettingRow>
            <SettingRow label="Repair" testId="read-setting-csvRepair">
              {displayValue(data?.csvRepair)}
            </SettingRow>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * The status side of a preview, beside the file grid (user, 2026-10-27: see
 * what matched and what not while working in the file): the verdict and its
 * reasons, the date format, each column's state against the LIVE form, and
 * how the file was read.
 *
 * All server text renders as React text nodes, never markup.
 *
 * @param result  { ok, message, failures, warnings, data }
 * @param isStale the form has changed since this preview
 * @param values  the LIVE form values
 * @param fileKind the detected file type's name, or null
 * @param isCsv   the file is a CSV - shows the CSV settings
 * @param onApply (field, value) - a suggested header
 * @param onPickDateFormat (format)
 * @param onSetNewestFirst (boolean)
 */
const FormatPreviewStatus = ({
  result,
  isStale,
  values,
  fileKind,
  isCsv,
  onApply,
  onPickDateFormat,
  onSetNewestFirst
}) => {
  const data = result?.data;
  const mappings = useMemo(
    () => toColumnMappings(data, values),
    [data, values]
  );
  const dateState = toDateFormatState(data?.dateFormat, values?.dateFormats);
  // `money` fed the "Statement" figures - not rendered since 2026-10-27.
  const { stats /* , money */ } = toPreviewStats(data);

  const shown = mappings.filter(
    (item) => item.state !== 'unset' || item.required
  );
  const unset = mappings.filter(
    (item) => item.state === 'unset' && !item.required
  );

  return (
    <div data-testid="bank-statement-format-status">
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
          {result.ok ? 'The file can be read' : 'The file could not be read'}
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
        {/* The counts that say how far the read got. */}
        <div className="d-flex flex-wrap gap-2 mt-2">
          {stats.map((stat) => (
            <span
              key={stat.key}
              className="rounded px-2 py-1 fs-12"
              style={noteStyle(stat.tone ?? 'secondary')}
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
          You changed the format in the file view - press Preview to check it.
        </div>
      )}

      <DateFormatPanel state={dateState} onPick={onPickDateFormat} />

      {/*
        Replaced 2026-10-27: Preview reports the date format itself now
        (`dateFormat`, DateFormatPanel above) and the Date Formats input is not
        on screen. The old hint guessed formats from the file's dates
        (dateFormatHint in formatPreview.js):

        {hint && (
          <div className="mt-2 pt-2 border-top" data-testid="bank-statement-format-date-hint">
            <span className="fw-semibold">Check the date format: </span>
            dates in the file look like <span className="font-monospace">{hint.sample}</span>
            {hint.dateFormats ? (<>, and Date Formats is <span className="font-monospace">{hint.dateFormats}</span>.</>) : (', and no Date Formats is set.')}
            The formats that read the file's own dates - one click:
            <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
              {hint.suggestions.map((format) => (
                <Button key={format} type="button" size="sm" variant="outline-success"
                  onClick={() => onApply('dateFormats', format)}
                  data-testid={`bank-statement-format-use-date-${format}`}>
                  Use <span className="font-monospace">{format}</span>
                </Button>
              ))}
              <Button type="button" variant="link" size="sm" className="p-0"
                onClick={() => onEditOption('dateFormats')}>
                Edit Date Formats
              </Button>
            </div>
          </div>
        )}
      */}

      {/* Which header each column is read from - found, missing, changed
          since the preview, or a header the backend thinks fits. */}
      {mappings.length > 0 && (
        <div className="mt-3">
          <PanelTitle note="click a header in the file to change">
            Columns
          </PanelTitle>
          <ul
            className="list-unstyled mb-0 fs-12"
            data-testid="bank-statement-format-mappings">
            {shown.map((mapping) => (
              <li
                key={mapping.key}
                className="d-flex flex-wrap align-items-center gap-2 py-1"
                style={ROW_STYLE}
                data-testid={`bank-statement-format-mapping-${mapping.field ?? mapping.key}`}
                data-state={mapping.state}>
                {STATE_ICON[mapping.state]}
                <span className="fw-semibold" style={{ minWidth: '6.5rem' }}>
                  {mapping.label}
                  {mapping.required && <span className="text-danger"> *</span>}
                </span>
                <span
                  className="text-break flex-grow-1"
                  style={{ flexBasis: 0 }}>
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
                    onClick={() => onApply(mapping.field, mapping.suggestion)}>
                    Use &ldquo;{mapping.suggestion}&rdquo;
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {unset.length > 0 && (
            <div className="text-muted fs-12 mt-1">
              Not mapped: {unset.map((item) => item.label).join(', ')}
            </div>
          )}
        </div>
      )}

      <FileSettingsPanel
        data={data}
        values={values}
        isCsv={isCsv}
        onSetNewestFirst={onSetNewestFirst}
      />

      {/*
        Not rendered since 2026-10-27 (user: not necessary information) - the
        statement's period, opening / closing balance and debit / credit
        totals. To restore, uncomment this, `money` above and the two
        formatter imports.

      {money.length > 0 && (
        <div className="mt-3" data-testid="bank-statement-format-figures">
          <PanelTitle>Statement</PanelTitle>
          <div className="row g-2">
            {money.map((item) => (
              <div className="col-6" key={item.key}>
                <div className="text-muted fs-12">{item.label}</div>
                <div className="fw-semibold">
                  {item.isDate
                    ? dateFormatter(item.value)
                    : amountFormatter(item.value)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      */}
    </div>
  );
};

export default FormatPreviewStatus;
