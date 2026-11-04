// --- third-party packages ---
import React, { Fragment, useEffect, useId, useMemo, useState } from 'react';
import { Form } from 'react-bootstrap';
import { BsChevronRight, BsChevronDown } from 'react-icons/bs';

/**
 * DimensionBreakdownTable
 *
 * A tree table where each dimension level (SBU, City, Zone, Hub…) occupies its
 * own column.  The depth — and therefore the column list — is driven entirely by
 * the data, so this works for Trial Balance, Transaction Report, Income Statement,
 * or any report that returns the same nested shape.
 *
 * Props
 * ─────
 * data              array     Root rows (required)
 * isLoading         bool      Show spinner while data is fetching
 * childrenKey       string    Key that holds child nodes   (default: 'children')
 * dimensionKey      string    Key that names the dimension  (default: 'dimensionName')
 * getLabel          fn        (row) => display string for any row
 *                             Default: row.accountName ?? row.name
 * rootColumnHeader  string    Header text for the root column (default: 'Account Name')
 * includeRootInDimensions bool When true the ROOT rows are themselves dimension
 *                             rows (e.g. a dimension-item mapping tree, whose
 *                             top level is already an SBU/Department/... node)
 *                             rather than a separate entity such as an account.
 *                             The dimension-column scan then starts at the roots
 *                             and no separate root label column is rendered.
 *                             Default false - Trial Balance et al. keep a
 *                             dedicated 'Account Name' root column.
 * columns           array     Fixed right columns: [{ key, header, align? }]
 *                             e.g. [{ key:'totalDrAmount', header:'Total Dr' }]
 * footerRows        array     Optional total rows rendered as <tfoot>
 *                             e.g. [{ label:'Grand Total', alignment:'right', totalDrAmount:'260.00', … }]
 *                             alignment defaults to 'right'; controls the label cell only
 * defaultAllExpanded bool     Start with all rows expanded (default: false)
 * emptyMessage      string    Shown when data is empty
 * fillEmptyCells    bool      Repeat every ancestor's label (root columns and
 *                             parent dimensions) on each descendant row, so no
 *                             row has blank cells to its left. Display only -
 *                             the data is not touched. Default false.
 * onFillEmptyCellsChange fn   (checked) => void. When passed, a "Fill in empty
 *                             cells" checkbox is shown beside Expand All. The
 *                             caller owns the state so its export can follow it.
 */

const INDENT_PER_LEVEL_PX = 16;
const EXPANDER_SLOT_STYLE = { display: 'inline-block', width: '1.125rem' };
const NO_LINEAGE = { root: null, dims: {} };

const DimensionBreakdownTable = ({
  data = [],
  isLoading = false,
  childrenKey = 'children',
  dimensionKey = 'dimensionName',
  getLabel = (row) => row?.accountName ?? row?.name,
  rootColumnHeader = 'Account Name',
  includeRootInDimensions = false,
  rootLeadingColumns = [],
  columns = [],
  footerRows = [],
  defaultAllExpanded = false,
  emptyMessage = 'No data available',
  fillEmptyCells = false,
  onFillEmptyCellsChange
}) => {
  const leadingColumns = includeRootInDimensions ? [] : rootLeadingColumns;
  const fillCheckboxId = useId();

  // ── 1. Derive ordered dimension column names from the tree ────────────────
  const dimensionColumns = useMemo(() => {
    const seen = new Map();
    const walk = (nodes) => {
      if (!Array.isArray(nodes)) return;
      for (const node of nodes) {
        const dim = node?.[dimensionKey];
        if (dim && !seen.has(dim)) seen.set(dim, seen.size);
        walk(node?.[childrenKey]);
      }
    };
    if (includeRootInDimensions) walk(data);
    else for (const root of data) walk(root?.[childrenKey]);
    return [...seen.keys()];
  }, [data, childrenKey, dimensionKey, includeRootInDimensions]);

  // ── 2. Pre-walk the tree to collect IDs of all expandable rows ───────────
  const allExpandableIds = useMemo(() => {
    const ids = [];
    const walk = (nodes, prefix) => {
      if (!Array.isArray(nodes)) return;
      nodes.forEach((node, i) => {
        const id = `${prefix}${i}`;
        const children = node?.[childrenKey];
        if (Array.isArray(children) && children.length > 0) {
          ids.push(id);
          walk(children, `${id}-`);
        }
      });
    };
    walk(data, '');
    return ids;
  }, [data, childrenKey]);

  // ── 3. Expand / collapse state ────────────────────────────────────────────
  const [expanded, setExpanded] = useState(() =>
    defaultAllExpanded ? new Set(allExpandableIds) : new Set()
  );

  // Reset when data changes (e.g. new filter applied)
  useEffect(() => {
    setExpanded(defaultAllExpanded ? new Set(allExpandableIds) : new Set());
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const expandAll = () => setExpanded(new Set(allExpandableIds));
  const collapseAll = () => setExpanded(new Set());

  // ── 4. Recursive row renderer ─────────────────────────────────────────────
  // An ancestor's label repeated by fillEmptyCells: same indent as on the
  // ancestor's own row with the expander slot left empty, so it lines up in its
  // column - but never bold, the row's own cell is what shows its level.
  const renderInheritedLabel = (text, atDepth) => (
    <span
      className="d-flex align-items-center"
      style={{ paddingLeft: `${atDepth * INDENT_PER_LEVEL_PX}px` }}>
      <span className="flex-shrink-0" style={EXPANDER_SLOT_STYLE} />
      <span style={{ color: 'var(--table-body-text)' }}>{text}</span>
    </span>
  );

  // `lineage` is what this row's ancestors showed: the root node (for the
  // leading and root columns) and, per dimension, the label + depth it had.
  const renderRows = (nodes, depth, idPrefix = '', lineage = NO_LINEAGE) => {
    if (!Array.isArray(nodes)) return null;

    return nodes.map((node, idx) => {
      const rowId = `${idPrefix}${idx}`;
      const children = node?.[childrenKey];
      const hasChildren = Array.isArray(children) && children.length > 0;
      const isOpen = expanded.has(rowId);
      const dimName = node?.[dimensionKey];
      const isRoot = depth === 0;
      const label = getLabel(node);

      const ExpandIcon = isOpen ? BsChevronDown : BsChevronRight;
      const expander = hasChildren ? (
        <button
          type="button"
          className="btn btn-sm p-0 border-0 me-1 flex-shrink-0"
          style={{ lineHeight: 1, background: 'none', color: 'var(--primary)' }}
          onClick={() => toggle(rowId)}
          aria-label={isOpen ? 'Collapse' : 'Expand'}>
          <ExpandIcon size={10} />
        </button>
      ) : (
        <span className="flex-shrink-0" style={EXPANDER_SLOT_STYLE} />
      );

      const ownLabel = (
        <span
          className="d-flex align-items-center"
          style={{ paddingLeft: `${depth * INDENT_PER_LEVEL_PX}px` }}>
          {expander}
          <span
            style={{
              fontWeight: hasChildren ? 600 : 400,
              color: 'var(--table-body-text)'
            }}>
            {label}
          </span>
        </span>
      );

      // Leading columns belong to the root row; a filled descendant row
      // repeats its root's values.
      const leadingSource = isRoot
        ? node
        : fillEmptyCells
          ? lineage.root
          : null;

      return (
        <Fragment key={rowId}>
          <tr>
            {leadingColumns.map((col) => (
              <td
                key={col.key}
                style={{
                  fontWeight: isRoot && hasChildren ? 600 : 400,
                  color: 'var(--table-body-text)',
                  whiteSpace: 'nowrap'
                }}>
                {leadingSource &&
                  (col.render
                    ? col.render(leadingSource?.[col.key], leadingSource)
                    : (leadingSource?.[col.key] ?? ''))}
              </td>
            ))}

            {/* Root column — only root-level rows fill this (and, with
                fillEmptyCells, their descendants). Skipped entirely when the
                roots are dimension rows themselves. */}
            {!includeRootInDimensions && (
              <td style={{ minWidth: '12rem' }}>
                {isRoot
                  ? ownLabel
                  : fillEmptyCells &&
                    lineage.root &&
                    renderInheritedLabel(getLabel(lineage.root), 0)}
              </td>
            )}

            {/* One column per discovered dimension */}
            {dimensionColumns.map((dim) => {
              const inherited = fillEmptyCells ? lineage.dims[dim] : null;
              return (
                <td key={dim} style={{ minWidth: '10rem' }}>
                  {dimName === dim
                    ? ownLabel
                    : inherited &&
                      renderInheritedLabel(inherited.label, inherited.depth)}
                </td>
              );
            })}

            {/* Fixed right columns (Dr, Cr, Balance, etc.) */}
            {columns.map((col) => (
              <td
                key={col.key}
                className={col.align === 'left' ? 'text-start' : 'text-end'}
                style={{ color: 'var(--table-body-text)', minWidth: '8rem' }}>
                {col.render
                  ? col.render(node?.[col.key], node)
                  : (node?.[col.key] ?? '')}
              </td>
            ))}
          </tr>

          {hasChildren &&
            isOpen &&
            renderRows(children, depth + 1, `${rowId}-`, {
              root: isRoot ? node : lineage.root,
              dims: dimName
                ? { ...lineage.dims, [dimName]: { label, depth } }
                : lineage.dims
            })}
        </Fragment>
      );
    });
  };

  // ── 5. Render ─────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div
          className="spinner-border spinner-border-sm text-primary"
          role="status"
        />
        <span className="ms-2 text-muted">Loading...</span>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="text-center text-muted py-5 fst-italic">
        {emptyMessage}
      </div>
    );
  }

  const hasFooter = Array.isArray(footerRows) && footerRows.length > 0;

  return (
    <div>
      {/* Toolbar */}
      <div className="d-flex justify-content-end align-items-center gap-2 mb-2">
        {onFillEmptyCellsChange && (
          <Form.Check
            type="checkbox"
            id={fillCheckboxId}
            label="Fill in empty cells"
            title="Repeat the account and parent dimensions on every row"
            checked={fillEmptyCells}
            onChange={(event) => onFillEmptyCellsChange(event.target.checked)}
            className="mb-0 me-2"
            data-testid="breakdown-fill-empty-cells"
          />
        )}
        <button className="btn btn-sm btn-outline-primary" onClick={expandAll}>
          Expand All
        </button>
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={collapseAll}>
          Collapse All
        </button>
      </div>

      <div className="table-responsive">
        <table
          className="table table-bordered table-hover table-sm mb-0"
          style={{ fontSize: '0.85rem' }}>
          <thead className="thead-primary">
            <tr>
              {leadingColumns.map((col) => (
                <th key={col.key}>{col.header}</th>
              ))}
              {!includeRootInDimensions && <th>{rootColumnHeader}</th>}
              {dimensionColumns.map((dim) => (
                <th key={dim}>{dim}</th>
              ))}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.align === 'left' ? 'text-start' : 'text-end'}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>{renderRows(data, 0)}</tbody>

          {hasFooter && (
            <tfoot>
              {footerRows.map((row, i) => (
                <tr key={i}>
                  <td
                    colSpan={
                      (includeRootInDimensions ? 0 : 1) +
                      leadingColumns.length +
                      dimensionColumns.length
                    }
                    style={{
                      textAlign: row?.alignment ?? 'right',
                      fontWeight: 'bold',
                      color: 'var(--table-body-text)'
                    }}>
                    {row?.label ?? 'Total'}
                  </td>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={
                        col.align === 'left' ? 'text-start' : 'text-end'
                      }
                      style={{
                        fontWeight: 'bold',
                        color: 'var(--table-body-text)'
                      }}>
                      {col.render
                        ? col.render(row?.[col.key], row)
                        : (row?.[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default DimensionBreakdownTable;
