import React from 'react';
import { CommonTitle } from './CommonTitle';

/**
 * @component
 * @param {Object} props - Component props
 * @param {String} props.title - Title of the card
 * @param {Array.<{ header: String, body: String }>} props.data - Rich text data
 * @param {Boolean} props.contentIndent - Flag that moves the content to the right
 * @param {Boolean} props.spaceBetween - Flag that enables the space between the title and the content
 * @returns {JSX.Element}
 */
export const DetailsSection = ({
  title,
  data,
  contentIndent = false,
  spaceBetween = false
}) => {
  return (
    <div className="mx-4 break-avoid no-break-in-print-mode">
      <CommonTitle title={title} hasExtraMargin />
      <div
        {...(contentIndent ? { className: 'ms-5' } : {})}
        {...(spaceBetween ? { style: { marginTop: '0.5rem' } } : {})}
        dangerouslySetInnerHTML={{ __html: data }}
      />
    </div>
  );
};

