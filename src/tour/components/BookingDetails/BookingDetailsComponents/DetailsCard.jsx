import React from 'react';
import { CommonTitle } from './CommonTitle';

export const DetailsCard = ({
  title,
  firstColumnContent,
  secondColumnContent
}) => {
  return (
    <>
      <CommonTitle title={title} hasExtraMargin />

      {/* Card wrapper */}
      <div className="p-2 rounded-3 text-dark invoice-header-background-color">
        {/* Card header section */}
        <div className="d-flex justify-content-between text-dark px-2">
          <div>
            <p className="my-0 invoice-fw-medium">Tour Code</p>
            <p className="my-0">T001</p>
          </div>

          <div>
            <p className="my-0">Request ID: GF17012024F5HS0</p>
            <p className="my-0">Outbound</p>
          </div>
        </div>

        {/* Card body section */}
        <div className="border border-2 border-light rounded-3 bg-white mt-1">
          <div className="row">
            <div className="border-right-dashed" style={{ width: '25.2%' }}>
              <div className="px-5 py-3">{firstColumnContent}</div>
            </div>
            <div className="col">
              <div className="px-5 py-3">{secondColumnContent}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

