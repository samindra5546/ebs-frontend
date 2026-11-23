// --- third-party packages ---
import { forwardRef, useMemo } from 'react';
import { Button } from 'react-bootstrap';
import {
  MdCancel,
  MdCheckCircle,
  MdErrorOutline,
  MdLightbulbOutline,
  MdSync
} from 'react-icons/md';

// --- @reconciliation module ---
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- local ---
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import { headerNames, toGrid } from '../utils/topUpFormat';
import FormatFileGrid from './FormatFileGrid';

const MATCH_STATUS = { NOT_MATCHED: 0, MATCHED: 1, CLOSE: 2 };
const MAX_SAMPLE_LINES = 20;

const PANEL_STYLE = {
  border: '1px solid var(--border-color)',
  borderRadius: '0.375rem',
  maxHeight: '34rem',
  overflow: 'auto'
};

const ColumnState = ({ role, column, value, onApply }) => {
  const configured = String(value ?? '').trim();
  const status = column ? Number(column.status) : null;
  const suggestion = column?.matchedHeader;
  const isSuggestion =
    suggestion &&
    !headerNames(configured).includes(String(suggestion).trim().toLowerCase());

  let icon = <MdCancel size={18} color="var(--danger)" />;
  let detail = (
    <span className="text-muted">Not mapped - pick its header in the file</span>
  );

  if (configured && status === MATCH_STATUS.MATCHED) {
    icon = <MdCheckCircle size={18} color="var(--success)" />;
    detail = <span className="fw-semibold">&ldquo;{configured}&rdquo;</span>;
  } else if (configured && status === null) {
    icon = <MdSync size={18} color="var(--info)" />;
    detail = (
      <>
        <span className="fw-semibold">&ldquo;{configured}&rdquo;</span>
        <span className="text-muted"> &middot; preview to check</span>
      </>
    );
  } else if (configured) {
    detail = (
      <>
        <span className="fw-semibold">&ldquo;{configured}&rdquo;</span> is not
        in the header row
      </>
    );
  } else if (!role.required) {
    icon = <MdCancel size={18} color="var(--secondary)" />;
    detail = <span className="text-muted">Optional - not mapped</span>;
  }

  if (isSuggestion && (status === MATCH_STATUS.CLOSE || !configured)) {
    icon = <MdLightbulbOutline size={18} color="var(--info)" />;
  }

  return (
    <div
      className="d-flex align-items-start gap-2 py-2"
      style={{ borderBottom: '1px solid var(--border-color)' }}>
      <span className="flex-shrink-0">{icon}</span>
      <div className="flex-grow-1 fs-12" style={{ minWidth: 0 }}>
        <div className="fw-bold">
          {role.label}
          {role.required && <span className="text-danger ms-1">*</span>}
        </div>
        <div className="text-break">{detail}</div>
        {isSuggestion && (status === MATCH_STATUS.CLOSE || !configured) && (
          <div className="d-flex align-items-center gap-2 mt-1">
            <span>
              Is it &ldquo;<span className="fw-semibold">{suggestion}</span>
              &rdquo;?
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline-primary"
              className="py-0"
              onClick={() => onApply(role.key, suggestion)}>
              Use it
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const FormatPreviewPanel = forwardRef(
  (
    {
      result,
      isStale,
      values,
      roles,
      readValue,
      figures = [],
      sampleColumns = [],
      sampleFlagKey,
      sampleFlagLabel,
      onApply,
      onSetHeaderRow,
      onSetDataStart,
      onSelectSheet
    },
    ref
  ) => {
    const { names: fileKindNames } = useTopUpEnum('FileKinds', Boolean(result));
    const data = result?.data;
    const grid = useMemo(() => toGrid(data), [data]);

    if (!result) return null;

    const columns = Array.isArray(data?.columns) ? data.columns : [];
    const columnOf = (role) =>
      columns.find(
        (column) =>
          String(column?.field).toLowerCase() ===
          role.previewField.toLowerCase()
      );
    const sheetNames = Array.isArray(data?.sheetNames) ? data.sheetNames : [];
    const sheetIndex = Number(values?.sheetIndex) || 0;
    const sampleLines = (
      Array.isArray(data?.sampleLines) ? data.sampleLines : []
    ).slice(0, MAX_SAMPLE_LINES);
    const fileKind =
      data?.detectedFileKind !== null && data?.detectedFileKind !== undefined
        ? (fileKindNames.get(String(data.detectedFileKind)) ??
          String(data.detectedFileKind))
        : null;

    let verdict = {
      tone: 'success',
      icon: MdCheckCircle,
      title: 'The file reads with these settings',
      text: 'Check the figures and the sample lines, then save.'
    };
    if (isStale) {
      verdict = {
        tone: 'info',
        icon: MdSync,
        title: 'You changed the format',
        text: 'Preview again to check it before saving.'
      };
    } else if (!result.ok) {
      verdict = {
        tone: 'danger',
        icon: MdErrorOutline,
        title: result.message || 'The file does not read with these settings',
        text: 'Fix what is listed below, then preview again.'
      };
    }
    const VerdictIcon = verdict.icon;

    return (
      <div
        ref={ref}
        style={{ scrollMarginTop: '6rem' }}
        data-testid="topup-format-preview">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-2">
          <div>
            <div className="fw-bold">
              The file
              {fileKind && (
                <span className="text-muted fw-normal fs-12 ms-2">
                  {fileKind}
                </span>
              )}
            </div>
            <div className="text-muted fs-12">
              Click a row number to set the header row or the first data row,
              and a header to say which column it is.
            </div>
          </div>
          {sheetNames.length > 1 && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="text-muted fs-12">Sheet</span>
              {sheetNames.map((name, index) => (
                <Button
                  key={`${index}-${name}`}
                  type="button"
                  size="sm"
                  variant={
                    sheetIndex === index ? 'primary' : 'outline-secondary'
                  }
                  onClick={() => onSelectSheet(index)}>
                  {name}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="row g-3">
          <div className="col-12 col-xl-8">
            {grid.rows.length > 0 ? (
              <FormatFileGrid
                grid={grid}
                values={values}
                roles={roles}
                readValue={readValue}
                onMapHeader={onApply}
                onSetHeaderRow={onSetHeaderRow}
                onSetDataStart={onSetDataStart}
              />
            ) : (
              <div
                className="rounded p-3 text-muted fs-12"
                style={{ border: '1px dashed var(--border-color)' }}>
                The preview sent back no rows from the file to show.
              </div>
            )}
          </div>

          <div className="col-12 col-xl-4">
            <div className="p-3" style={PANEL_STYLE}>
              <div
                className="d-flex align-items-start gap-2 rounded py-2 px-3 mb-3"
                style={noteStyle(verdict.tone)}
                tabIndex={-1}
                data-preview-verdict>
                <VerdictIcon
                  size={18}
                  color={`var(--${verdict.tone})`}
                  className="flex-shrink-0 mt-1"
                />
                <div>
                  <div className="fw-bold">{verdict.title}</div>
                  <div className="fs-12">{verdict.text}</div>
                </div>
              </div>

              {result.failures?.length > 0 && (
                <ul className="fs-12 text-danger ps-3 mb-3">
                  {result.failures.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              )}
              {result.warnings?.length > 0 && (
                <div className="mb-3">
                  <div className="fw-bold fs-12">Warnings</div>
                  <ul className="fs-12 ps-3 mb-0">
                    {result.warnings.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {figures.length > 0 && (
                <div className="row g-2 mb-3">
                  {figures.map((figure) => (
                    <div className="col-6" key={figure.label}>
                      <div className="text-muted fs-12">{figure.label}</div>
                      <div className="fw-semibold">{figure.value ?? '-'}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="fw-bold mb-1">Columns</div>
              {roles.map((role) => (
                <ColumnState
                  key={role.key}
                  role={role}
                  column={isStale ? null : columnOf(role)}
                  value={readValue(role.key)}
                  onApply={onApply}
                />
              ))}
            </div>
          </div>
        </div>

        {sampleLines.length > 0 && sampleColumns.length > 0 && (
          <div className="mt-4">
            <div className="fw-bold mb-1">
              Sample lines
              {sampleFlagLabel && (
                <span className="text-muted fw-normal fs-12 ms-2">
                  Greyed rows are kept for viewing only - {sampleFlagLabel}
                </span>
              )}
            </div>
            <div style={{ maxHeight: '18rem', overflow: 'auto' }}>
              <table className="table table-sm table-bordered mb-0 fs-12">
                <thead>
                  <tr>
                    {sampleColumns.map((column) => (
                      <th
                        key={column.key}
                        className={column.align === 'end' ? 'text-end' : ''}>
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sampleLines.map((line, index) => (
                    <tr
                      key={index}
                      style={
                        sampleFlagKey && line?.[sampleFlagKey] === false
                          ? { opacity: 0.5 }
                          : undefined
                      }>
                      {sampleColumns.map((column) => (
                        <td
                          key={column.key}
                          className={
                            column.align === 'end' ? 'text-end text-nowrap' : ''
                          }>
                          {column.format
                            ? column.format(line?.[column.key], line)
                            : (line?.[column.key] ?? '')}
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

FormatPreviewPanel.displayName = 'FormatPreviewPanel';

export default FormatPreviewPanel;
