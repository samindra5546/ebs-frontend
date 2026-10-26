/**
 * Active / Inactive pill for a bank statement format - the list's Status
 * column and the View modal share it. Same `.odoo-badge` classes as the
 * admin tables' StatusBadge, without reaching into the security module.
 */
const FormatStatusBadge = ({ isActive }) => (
  <span
    className={`odoo-badge ${isActive ? 'odoo-badge--success' : 'odoo-badge--muted'}`}>
    {isActive ? 'Active' : 'Inactive'}
  </span>
);

export default FormatStatusBadge;
