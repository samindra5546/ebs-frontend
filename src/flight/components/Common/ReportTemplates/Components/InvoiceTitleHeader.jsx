import React from 'react';

const InvoiceTitleHeader = ({ buttonName }) => {
  return (
    <div className="">
      <button className="common-button">{buttonName}</button>
    </div>
  );
};

export default InvoiceTitleHeader;
