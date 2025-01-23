import React from 'react';

/**
 * @component
 * @param {Object} props - Component props
 * @param {String} props.title - Component title
 * @param {Boolean} [props.hasExtraMargin=false] - Flag to check if the paragraph is placed a little to the right of the contents after it
 * @returns {JSX.Element}
 */
export const CommonTitle = ({ title, hasExtraMargin = false }) => {
  return (
    <p
      className={`invoice-fw-medium mb-0 fs-5 invoice-theme-color ${hasExtraMargin ? 'ms-3' : ''}`}>
      {title}
    </p>
  );
};

