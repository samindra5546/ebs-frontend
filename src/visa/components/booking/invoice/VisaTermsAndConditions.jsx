import React from 'react';

/**
 * @component
 * @param {Object} props
 * @param {String} props.htmlContent - Rich text in string format
 * @returns {JSX.Element}
 */
export const VisaTermsAndConditions = ({ htmlContent }) => {
  return (
    <div className="mx-4 break-avoid no-break-in-print-mode">
      <div className="ms-4" dangerouslySetInnerHTML={{ __html: htmlContent }} />
    </div>
  );
};

