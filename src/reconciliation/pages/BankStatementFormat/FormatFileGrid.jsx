// --- third-party packages ---
import { useState } from 'react';
import { Overlay, Popover } from 'react-bootstrap';
import { MdCheck } from 'react-icons/md';

// --- local ---
import { liveColumnTags } from './formatPreview';
import { COLUMN_ROLES } from './formatSettings';

const tint = (tone, percent) =>
  `color-mix(in srgb, var(--${tone}) ${percent}%, var(--card-bg))`;

// Its height comes from `className` - beside the status it matches the status
// panel's (FormatPreview.module.css).
const WRAP_STYLE = {
  overflow: 'auto',
  border: '1px solid var(--border-color)',
  borderRadius: '0.375rem'
};
// Sticky header cells need their own opaque background, and a box-shadow
// rather than a border (borders do not travel with a sticky cell).
const STICKY_HEAD = {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  backgroundColor: 'var(--card-bg)',
  boxShadow: 'inset 0 -1px 0 var(--border-color)',
  verticalAlign: 'bottom'
};
const ROW_NUMBER_STYLE = { width: '1%', whiteSpace: 'nowrap' };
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

/**
 * The sample file's first rows, as the backend read them - a spreadsheet
 * view the format is set from (the typed-in fields are gone, 2026-10-27):
 *  - a row number opens a menu: make it the header row (data then starts on
 *    the next row), or the first transaction row;
 *  - a cell in the header row maps that header to a column field.
 *
 * Header row, data start and the column tags follow the LIVE form, so a click
 * shows at once; whether the new settings really read is the next preview's
 * call. Rows above the data are dimmed. Cell text renders as text nodes.
 *
 * @param onSetHeaderRow (rowNumber, cells)
 * @param onSetDataStart (rowNumber)
 * @param onMapHeader    (field, header) - '' unmaps
 * @param className      sizes the scrolling wrapper
 */
const FormatFileGrid = ({
  grid,
  values,
  onSetHeaderRow,
  onSetDataStart,
  onMapHeader,
  className
}) => {
  /**
   * The open menu: a header cell's "use as" ({ kind: 'header', target,
   * header }) or a row number's ({ kind: 'row', target, row }).
   */
  const [menu, setMenu] = useState(null);

  if (!grid?.rows?.length) return null;

  const headerRowNumber = Number(values?.headerRowNumber) || null;
  const dataStartRowNumber = Number(values?.dataStartRowNumber) || null;
  const headerRow = grid.rows.find((row) => row.rowNumber === headerRowNumber);
  const tags = liveColumnTags(headerRow?.cells, values);

  const rowStyle = (rowNumber) => {
    if (rowNumber === headerRowNumber)
      return { backgroundColor: tint('info', 16), fontWeight: 600 };
    if (dataStartRowNumber && rowNumber < dataStartRowNumber)
      return { opacity: 0.55 };
    return undefined;
  };

  const chooseRole = (role) => {
    const header = menu?.header?.trim();
    if (!header) return;
    // Picking the role this header already fills clears it instead.
    const isCurrent = values?.[role.field]?.trim?.() === header;
    onMapHeader(role.field, isCurrent ? '' : header);
    setMenu(null);
  };

  const menuRow = menu?.kind === 'row' ? menu.row : null;
  // Data cannot start on or above the header row.
  const canStartDataAt =
    menuRow && headerRowNumber && menuRow.rowNumber > headerRowNumber;

  const rowMenuItems = menuRow
    ? [
        {
          key: 'header',
          label: 'Header row',
          note: 'data starts on the next row',
          isCurrent: menuRow.rowNumber === headerRowNumber,
          onClick: () => onSetHeaderRow(menuRow.rowNumber, menuRow.cells)
        },
        {
          key: 'data',
          label: 'First transaction row',
          note: canStartDataAt ? null : 'pick a row below the header',
          isCurrent: menuRow.rowNumber === dataStartRowNumber,
          disabled: !canStartDataAt,
          onClick: () => onSetDataStart(menuRow.rowNumber)
        }
      ]
    : [];

  return (
    <>
      <div
        className={className}
        style={WRAP_STYLE}
        data-testid="bank-statement-format-grid">
        <table className="table table-sm mb-0 fs-12">
          <thead>
            <tr>
              <th style={{ ...STICKY_HEAD, ...ROW_NUMBER_STYLE }}>Row</th>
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
                  {tags[index]?.map((role) => (
                    <span
                      key={role.field}
                      className="odoo-badge odoo-badge--success me-1"
                      data-testid={`grid-tag-${role.field}`}>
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
                  style={rowStyle(row.rowNumber)}
                  data-testid={`grid-row-${row.rowNumber}`}>
                  <td style={ROW_NUMBER_STYLE}>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 fs-12"
                      title={`Row ${row.rowNumber}: header or first transaction row`}
                      aria-haspopup="menu"
                      data-testid={`grid-row-number-${row.rowNumber}`}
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
                          !isHeader && {
                            backgroundColor: tint('success', 6)
                          })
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
        // Opens above when the header cell is low on screen - react-bootstrap
        // leaves flipping off unless asked.
        flip
        rootClose
        onHide={() => setMenu(null)}>
        {menuRow ? (
          <Popover data-testid="bank-statement-format-row-menu">
            <Popover.Header as="div" className="fs-12 fw-semibold">
              Use row {menuRow.rowNumber} as
            </Popover.Header>
            <Popover.Body className="p-1">
              {rowMenuItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="dropdown-item d-flex align-items-center gap-2 fs-12 rounded"
                  disabled={item.disabled}
                  data-testid={`grid-row-menu-${item.key}`}
                  onClick={() => {
                    item.onClick();
                    setMenu(null);
                  }}>
                  <span style={{ width: '1rem' }}>
                    {item.isCurrent && <MdCheck aria-label="current" />}
                  </span>
                  <span>
                    {item.label}
                    {item.note && (
                      <span className="d-block text-muted">{item.note}</span>
                    )}
                  </span>
                </button>
              ))}
            </Popover.Body>
          </Popover>
        ) : (
          <Popover data-testid="bank-statement-format-map-menu">
            <Popover.Header as="div" className="fs-12 fw-semibold">
              Use &ldquo;{menu?.header}&rdquo; as
            </Popover.Header>
            <Popover.Body className="p-1">
              {COLUMN_ROLES.map((role) => {
                const isCurrent =
                  values?.[role.field]?.trim?.() === menu?.header?.trim();
                return (
                  <button
                    key={role.field}
                    type="button"
                    className="dropdown-item d-flex align-items-center gap-2 fs-12 rounded"
                    onClick={() => chooseRole(role)}>
                    <span style={{ width: '1rem' }}>
                      {isCurrent && <MdCheck aria-label="current" />}
                    </span>
                    {role.label}
                    {role.required && <span className="text-danger">*</span>}
                  </button>
                );
              })}
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  );
};

export default FormatFileGrid;
