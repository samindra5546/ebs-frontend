import React from 'react';

const SectionHeader = ({ headerText = '' }) => {
  return headerText ? (
    <div className="mt-4">
      <h4 className="text-accent fw-bold">{headerText}</h4>
    </div>
  ) : null;
};

export default SectionHeader;
