import React from 'react';
import { CommonTitle } from './CommonTitle';

/**
 * @component
 * @param {Object} props - Component props
 * @param {String} props.title - Title of the card
 * @param {Array.<{ header: String, body: String }>} props.data - Rich text data
 * @returns {JSX.Element}
 */
export const DetailsSection = ({ title, data }) => {
  return (
    <div className="mx-4 no-break-in-print-mode break-avoid">
      <CommonTitle title={title} hasExtraMargin />
      <div dangerouslySetInnerHTML={{ __html: data }} />
    </div>
  );
};

