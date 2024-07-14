import React from 'react';

const SectionHeader = ({ headerText = '' }) => {
  return headerText ? (
    <div className="break-avoid mt-4">
      <h4 className="text-accent font-w600 ps-3">{headerText}</h4>
    </div>
  ) : null;
};

export default SectionHeader;
