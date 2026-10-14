// --- third-party packages ---
import React from 'react';

const SectionCard = ({
  icon,
  title,
  subtitle,
  className = 'h-100',
  // Optional controls on the right of the header (e.g. a button).
  actions,
  children
}) => (
  <div className={`border rounded p-3 ${className}`}>
    <div className="d-flex align-items-center gap-2 mb-4">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
        style={{
          width: '2.25rem',
          height: '2.25rem',
          background: 'var(--primary)',
          color: 'var(--on-primary)'
        }}>
        {icon}
      </span>
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
      {actions && <div className="ms-auto flex-shrink-0">{actions}</div>}
    </div>
    {children}
  </div>
);

export default SectionCard;
