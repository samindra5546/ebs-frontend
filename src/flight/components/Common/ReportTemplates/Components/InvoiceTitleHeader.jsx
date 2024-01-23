import React from 'react';

const InvoiceTitleHeader = ({ buttonName = '' }) => {
  return (
    <div>
      <p className="section-header-text">{buttonName}</p>
    </div>
  );
};

export default InvoiceTitleHeader;
