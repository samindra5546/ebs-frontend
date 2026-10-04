import React, { Fragment, useEffect, useMemo, useState } from 'react';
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
 */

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
  emptyMessage = 'No data available'
}) => {
  const leadingColumns = includeRootInDimensions ? [] : rootLeadingColumns;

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
  const renderRows = (nodes, depth, idPrefix = '') => {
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
        <span
          className="flex-shrink-0"
          style={{ display: 'inline-block', width: '1.125rem' }}
        />
      );

      const indentPx = depth * 16;

      return (
        <Fragment key={rowId}>
          <tr>
            {leadingColumns.map((col) => (
              <td
                key={col.key}
                style={{
                  fontWeight: hasChildren ? 600 : 400,
                  color: 'var(--table-body-text)',
                  whiteSpace: 'nowrap'
                }}>
                {isRoot &&
                  (col.render
                    ? col.render(node?.[col.key], node)
                    : (node?.[col.key] ?? ''))}
              </td>
            ))}

            {/* Root column — only root-level rows fill this. Skipped
                entirely when the roots are dimension rows themselves. */}
            {!includeRootInDimensions && (
              <td style={{ minWidth: '12rem' }}>
                {isRoot && (
                  <span
                    className="d-flex align-items-center"
                    style={{ paddingLeft: `${indentPx}px` }}>
                    {expander}
                    <span
                      style={{
                        fontWeight: hasChildren ? 600 : 400,
                        color: 'var(--table-body-text)'
                      }}>
                      {label}
                    </span>
                  </span>
                )}
              </td>
            )}

            {/* One column per discovered dimension */}
            {dimensionColumns.map((dim) => (
              <td key={dim} style={{ minWidth: '10rem' }}>
                {dimName === dim && (
                  <span
                    className="d-flex align-items-center"
                    style={{ paddingLeft: `${indentPx}px` }}>
                    {expander}
                    <span
                      style={{
                        fontWeight: hasChildren ? 600 : 400,
                        color: 'var(--table-body-text)'
                      }}>
                      {label}
                    </span>
                  </span>
                )}
              </td>
            ))}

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
            renderRows(children, depth + 1, `${rowId}-`)}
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
      <div className="d-flex justify-content-end gap-2 mb-2">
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
