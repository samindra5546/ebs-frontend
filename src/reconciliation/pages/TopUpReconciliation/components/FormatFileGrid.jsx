// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Overlay, Popover } from 'react-bootstrap';
import { MdCheck } from 'react-icons/md';

// --- local ---
import { headerNames } from '../utils/topUpFormat';

const tint = (tone, percent) =>
  `color-mix(in srgb, var(--${tone}) ${percent}%, var(--card-bg))`;

const WRAP_STYLE = {
  overflow: 'auto',
  border: '1px solid var(--border-color)',
  borderRadius: '0.375rem',
  maxHeight: '34rem'
};
const STICKY_HEAD = {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  backgroundColor: 'var(--card-bg)',
  boxShadow: 'inset 0 -1px 0 var(--border-color)',
  verticalAlign: 'bottom'
};
const ROW_NUMBER_STYLE = {
  width: '1%',
  whiteSpace: 'nowrap',
  position: 'sticky',
  left: 0,
  zIndex: 1,
  backgroundColor: 'var(--card-bg)',
  boxShadow: 'inset -1px 0 0 var(--border-color)'
};
const CORNER_STYLE = { ...STICKY_HEAD, ...ROW_NUMBER_STYLE, zIndex: 3 };
const HEAD_NAME_STYLE = {
  maxWidth: '14rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};
const ROWS_ABOVE_HEADER = 1;
const CELL_STYLE = {
  maxWidth: '16rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};
const CELL_BUTTON_STYLE = {
  background: 'none',
  border: 0,
  padding: 0,
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  textDecoration: 'underline dotted',
  textUnderlineOffset: '0.2em',
  cursor: 'pointer',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
};

const FormatFileGrid = ({
  grid,
  values,
  roles,
  readValue,
  onMapHeader,
  onSetHeaderRow,
  onSetDataStart
}) => {
  const [menu, setMenu] = useState(null);
  const wrapRef = useRef(null);
  const headerRowNumber = Number(values?.headerRowNumber) || null;
  const headerRowRef = useRef(headerRowNumber);
  headerRowRef.current = headerRowNumber;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !headerRowRef.current) return;
    const target =
      wrap.querySelector(
        `[data-row-number="${headerRowRef.current - ROWS_ABOVE_HEADER}"]`
      ) ?? wrap.querySelector(`[data-row-number="${headerRowRef.current}"]`);
    const head = wrap.querySelector('thead');
    if (target)
      wrap.scrollTop = Math.max(
        0,
        target.offsetTop - (head?.offsetHeight ?? 0)
      );
  }, [grid]);

  if (!grid?.rows?.length) return null;

  const dataStartRowNumber = Number(values?.dataStartRowNumber) || null;
  const headerRow = grid.rows.find((row) => row.rowNumber === headerRowNumber);

  const tags = (headerRow?.cells ?? []).map((cell) =>
    roles.filter((role) =>
      headerNames(readValue(role.key)).includes(cell.trim().toLowerCase())
    )
  );

  const rowStyle = (rowNumber) => {
    if (rowNumber === headerRowNumber)
      return { backgroundColor: tint('info', 16), fontWeight: 600 };
    if (dataStartRowNumber && rowNumber < dataStartRowNumber)
      return { opacity: 0.55 };
    return undefined;
  };

  const menuRow = menu?.kind === 'row' ? menu.row : null;
  const canStartDataAt =
    menuRow && headerRowNumber && menuRow.rowNumber > headerRowNumber;

  const chooseRole = (role) => {
    const header = menu?.header?.trim();
    if (!header) return;
    const isCurrent = headerNames(readValue(role.key)).includes(
      header.toLowerCase()
    );
    onMapHeader(role.key, isCurrent ? '' : header);
    setMenu(null);
  };

  return (
    <>
      <div ref={wrapRef} style={WRAP_STYLE} data-testid="topup-format-grid">
        <table className="table table-sm mb-0 fs-12">
          <thead>
            <tr>
              <th style={CORNER_STYLE}>Row</th>
              {grid.letters.map((letter, index) => (
                <th
                  key={letter}
                  style={{
                    ...STICKY_HEAD,
                    ...(tags[index]?.length && {
                      backgroundColor: tint('success', 14)
                    })
                  }}>
                  <div className="text-muted">{letter}</div>
                  {headerRow?.cells[index]?.trim() && (
                    <div
                      className="fw-semibold"
                      style={HEAD_NAME_STYLE}
                      title={headerRow.cells[index]}>
                      {headerRow.cells[index]}
                    </div>
                  )}
                  {tags[index]?.map((role) => (
                    <span
                      key={role.key}
                      className="odoo-badge odoo-badge--success me-1">
                      {role.label}
                    </span>
                  ))}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row) => {
              const isHeader = row.rowNumber === headerRowNumber;
              const isDataStart = row.rowNumber === dataStartRowNumber;
              return (
                <tr
                  key={row.rowNumber}
                  data-row-number={row.rowNumber}
                  style={rowStyle(row.rowNumber)}>
                  <td
                    style={{
                      ...ROW_NUMBER_STYLE,
                      ...(isHeader && { backgroundColor: tint('info', 16) })
                    }}>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 fs-12"
                      title={`Row ${row.rowNumber}: header or first data row`}
                      aria-haspopup="menu"
                      onClick={(event) =>
                        setMenu({
                          kind: 'row',
                          target: event.currentTarget,
                          row
                        })
                      }>
                      {row.rowNumber}
                    </button>
                    {isHeader && (
                      <span className="odoo-badge odoo-badge--info ms-1">
                        Header
                      </span>
                    )}
                    {isDataStart && !isHeader && (
                      <span className="odoo-badge odoo-badge--success ms-1">
                        Data starts
                      </span>
                    )}
                  </td>
                  {row.cells.map((cell, index) => (
                    <td
                      key={grid.letters[index]}
                      style={{
                        ...CELL_STYLE,
                        ...(tags[index]?.length &&
                          !isHeader && { backgroundColor: tint('success', 6) })
                      }}
                      title={cell}>
                      {isHeader && cell.trim() ? (
                        <button
                          type="button"
                          style={CELL_BUTTON_STYLE}
                          title={`Map "${cell}" to a column`}
                          aria-haspopup="menu"
                          onClick={(event) =>
                            setMenu({
                              kind: 'header',
                              target: event.currentTarget,
                              header: cell
                            })
                          }>
                          {cell}
                        </button>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Overlay
        show={Boolean(menu)}
        target={menu?.target}
        placement="bottom-start"
        flip
        rootClose
        onHide={() => setMenu(null)}>
        {menuRow ? (
          <Popover>
            <Popover.Header as="div" className="fs-12 fw-semibold">
              Use row {menuRow.rowNumber} as
            </Popover.Header>
            <Popover.Body className="p-1">
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 fs-12 rounded"
                onClick={() => {
                  onSetHeaderRow(menuRow.rowNumber);
                  setMenu(null);
                }}>
                <span style={{ width: '1rem' }}>
                  {menuRow.rowNumber === headerRowNumber && <MdCheck />}
                </span>
                <span>
                  Header row
                  <span className="d-block text-muted">
                    data starts on the next row
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 fs-12 rounded"
                disabled={!canStartDataAt}
                onClick={() => {
                  onSetDataStart(menuRow.rowNumber);
                  setMenu(null);
                }}>
                <span style={{ width: '1rem' }}>
                  {menuRow.rowNumber === dataStartRowNumber && <MdCheck />}
                </span>
                <span>
                  First data row
                  {!canStartDataAt && (
                    <span className="d-block text-muted">
                      pick a row below the header
                    </span>
                  )}
                </span>
              </button>
            </Popover.Body>
          </Popover>
        ) : (
          <Popover>
            <Popover.Header as="div" className="fs-12 fw-semibold">
              Use &ldquo;{menu?.header}&rdquo; as
            </Popover.Header>
            <Popover.Body className="p-1">
              {roles.map((role) => (
                <button
                  key={role.key}
                  type="button"
                  className="dropdown-item d-flex align-items-center gap-2 fs-12 rounded"
                  onClick={() => chooseRole(role)}>
                  <span style={{ width: '1rem' }}>
                    {headerNames(readValue(role.key)).includes(
                      String(menu?.header ?? '')
                        .trim()
                        .toLowerCase()
                    ) && <MdCheck />}
                  </span>
                  {role.label}
                  {role.required && <span className="text-danger">*</span>}
                </button>
              ))}
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  );
};

export default FormatFileGrid;
