import React from 'react';

const SectionTitle = ({ children }) => (
  <h6
    className="text-secondary fw-semibold text-uppercase pb-2 mb-3 border-bottom"
    style={{
      fontSize: '0.82rem',
      letterSpacing: '0.03em',
      borderLeft: '4px solid var(--primary)',
      paddingLeft: '0.6rem'
    }}>
    {children}
  </h6>
);

export default SectionTitle;
