// --- third-party packages ---
import { forwardRef, useMemo } from 'react';
import { Button } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- local ---
import styles from './FormatPreview.module.css';
import FormatFileGrid from './FormatFileGrid';
import { CSV_SETTING_KEYS, toGrid } from './formatPreview';
import FormatPreviewStatus from './FormatPreviewStatus';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

// Fed the "Transactions read" table - not rendered since 2026-10-27 (user),
// see the note at its render below.
// /** Parsed transactions shown; the rest are counted, not drawn. */
// const MAX_SAMPLE_LINES = 20;
//
// const isScalar = (value) =>
//   ['string', 'number', 'boolean'].includes(typeof value);
//
// /** `transactionDate` -> "Transaction Date". */
// const humanize = (key) =>
//   String(key)
//     .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
//     .replace(/^./, (char) => char.toUpperCase());

/**
 * The outcome of the last Preview, in two columns (user, 2026-10-27): the
 * file on the left - the format is set from it (FormatFileGrid) - and its
 * status on the right (FormatPreviewStatus), so what matched and what did not
 * stays in view while the user works in the file. The two share one height,
 * tops and bottoms aligned, each scrolling inside itself
 * (FormatPreview.module.css). On a narrow screen the status comes first.
 *
 * All server text renders as React text nodes, never markup.
 *
 * @param result  { ok, message, failures, warnings, data, values } - `values`
 *                are the settings the preview ran with (after what it
 *                detected was adopted)
 * @param isStale the form has changed since this preview
 * @param values  the LIVE form values - grid and status follow them
 * @param onApply (field, value) - set a column from a suggestion / the grid
 * @param onSetHeaderRow (rowNumber, cells)
 * @param onSetDataStart (rowNumber)
 * @param onSelectSheet (index)
 * @param onPickDateFormat (format)
 * @param onSetNewestFirst (boolean)
 */
const FormatPreviewResult = forwardRef(
  (
    {
      result,
      isStale,
      values,
      onApply,
      onSetHeaderRow,
      onSetDataStart,
      onSelectSheet,
      onPickDateFormat,
      onSetNewestFirst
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
    const grid = useMemo(() => toGrid(data), [data]);

    if (!result) return null;

    const fileKind =
      data?.detectedFileKind !== null && data?.detectedFileKind !== undefined
        ? (fileKindNames.get(String(data.detectedFileKind)) ??
          String(data.detectedFileKind))
        : null;
    // A CSV by its detected type - or by the backend reporting a CSV setting.
    const isCsv =
      /csv/i.test(fileKind ?? '') ||
      CSV_SETTING_KEYS.some(
        (key) => data?.[key] !== null && data?.[key] !== undefined
      );
    const sheetNames = Array.isArray(data?.sheetNames) ? data.sheetNames : [];
    const sheetIndex = Number(values?.sheetIndex) || 0;
    // Fed the "Transactions read" table - not rendered since 2026-10-27.
    // const sampleLines = (
    //   Array.isArray(data?.sampleLines) ? data.sampleLines : []
    // ).filter((line) => line && typeof line === 'object');
    // const sampleColumns = [
    //   ...new Set(
    //     sampleLines
    //       .slice(0, MAX_SAMPLE_LINES)
    //       .flatMap((line) =>
    //         Object.keys(line).filter(
    //           (key) => isScalar(line[key]) || line[key] === null
    //         )
    //       )
    //   )
    // ];

    return (
      <div
        ref={ref}
        // Clears the fixed app header when scrolled into view.
        style={{ scrollMarginTop: '6rem' }}
        data-testid="bank-statement-format-preview">
        {/* Above both panels, so the grid and the status start level. */}
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-2">
          <div>
            <div className="fw-bold">The file</div>
            <div className="text-muted fs-12">
              Click a row number to set the header row or the first transaction
              row, and a header to say which column it is.
            </div>
          </div>
          {sheetNames.length > 1 && (
            <div
              className="d-flex flex-wrap align-items-center gap-2"
              data-testid="bank-statement-format-sheets">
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

        <div className={styles.panels}>
          {/* ---- The file: where the format is set ---- */}
          {grid.rows.length > 0 ? (
            <FormatFileGrid
              className={styles.filePanel}
              grid={grid}
              values={values}
              onSetHeaderRow={onSetHeaderRow}
              onSetDataStart={onSetDataStart}
              onMapHeader={onApply}
            />
          ) : (
            <div
              className={`${styles.filePanel} rounded p-3 text-muted fs-12`}
              style={{ border: '1px dashed var(--border-color)' }}>
              The preview sent back no rows from the file to show.
            </div>
          )}

          {/* ---- What matched, and what did not ---- */}
          <div
            className={styles.statusPanel}
            data-testid="bank-statement-format-status-panel">
            <FormatPreviewStatus
              result={result}
              isStale={isStale}
              values={values}
              fileKind={fileKind}
              isCsv={isCsv}
              onApply={onApply}
              onPickDateFormat={onPickDateFormat}
              onSetNewestFirst={onSetNewestFirst}
            />
          </div>
        </div>

        {/*
          Not rendered since 2026-10-27 (user: "do not need this part") - the
          parsed sample lines repeated what the file grid already shows. To
          restore, uncomment this and the constants it uses (MAX_SAMPLE_LINES,
          isScalar, humanize, sampleLines, sampleColumns).

        {sampleLines.length > 0 && sampleColumns.length > 0 && (
          <div className="mt-4">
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
        */}
      </div>
    );
  }
);

FormatPreviewResult.displayName = 'FormatPreviewResult';

export default FormatPreviewResult;
