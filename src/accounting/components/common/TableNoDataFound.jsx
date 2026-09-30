// --- third-party packages ---
import React from 'react';

// Shared empty-state helper (Odoo's `o_view_nocontent`): a bold CTA line plus
// one muted explanatory sentence. This is the single empty state rendered by
// BOTH CommonTable and DataTable (and ~20 other tables), so restyling it here
// covers every list view at once.
//
// The outer <tr><td> is deliberately kept: a handful of consumers render this
// component OUTSIDE a table (e.g. ProductTiles.jsx, CashFlowReportPreview.jsx)
// and changing the root element would alter how those lay out.
const TableNoDataFound = ({
  title = 'No Data Found!',
  colSpan = 3,
  hint = 'Nothing matches the current filters yet. Adjust your search, or create the first record.'
}) => {
  return (
    <tr data-testid="table-empty">
      <td colSpan={colSpan} className="border-0">
        <div className="odoo-nocontent">
          <span className="odoo-nocontent-cta">{title}</span>
          {hint && <p className="odoo-nocontent-hint">{hint}</p>}
        </div>
      </td>
    </tr>
  );
};

export default TableNoDataFound;
