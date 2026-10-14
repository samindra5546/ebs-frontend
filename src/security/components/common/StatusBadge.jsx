// --- third-party packages ---
import React from 'react';

/** Active / Inactive pill for admin tables, on accounting's `.odoo-badge`. */
const StatusBadge = ({
  isActive,
  activeText = 'Active',
  inactiveText = 'Inactive'
}) => (
  <span
    className={`odoo-badge ${isActive ? 'odoo-badge--success' : 'odoo-badge--muted'}`}>
    {isActive ? activeText : inactiveText}
  </span>
);

export default StatusBadge;
