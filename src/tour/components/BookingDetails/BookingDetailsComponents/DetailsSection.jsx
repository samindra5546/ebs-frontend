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
    <div className="mx-4">
      <CommonTitle title={title} />
      <div dangerouslySetInnerHTML={{ __html: data }} />
      {/* <div className="invoice-font-sm">

        {paragraphBlocks?.map((paragraphBlock, index) => {
          return (
            <div key={index} className="mt-2">
              <p className="invoice-fw-medium my-0 lh-sm">
                {paragraphBlock.header}
              </p>
              <p className="my-0 text-dark lh-sm">{paragraphBlock.body}</p>
            </div>
          );
        })}
      </div> */}
    </div>
  );
};

