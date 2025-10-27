import React from 'react';
import '../../../index.css';

const CommonTooltip = ({ text, placement, children, show = true }) => {
  return (
    <div className="position-relative">
      {children}
      {show && (
        <div className={`tooltip custom-tooltip-${placement || 'top'}`}>
          <span className="w-100">{text}</span>
        </div>
      )}
    </div>
  );
};

export default CommonTooltip;

