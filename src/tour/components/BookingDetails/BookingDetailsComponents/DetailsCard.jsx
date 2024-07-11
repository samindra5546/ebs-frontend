import React from 'react';
import { CommonTitle } from './CommonTitle';

export const DetailsCard = ({
  title,
  data,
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
            <p className="my-0 invoice-fw-medium">{data?.packageName}</p>
            <p className="my-0">#{data?.tourCode}</p>
          </div>

          <div>
            <p className="my-0">Request ID: {data?.requestId}</p>
            <p className="my-0">{data?.tourDirection}</p>
          </div>
        </div>

        {/* Card body section */}
        <div className="border border-2 border-light rounded-3 bg-white mt-1">
          <div className="row">
            {/* <div className="border-right-dashed" style={{ width: '25.2%' }}>
              <div className="invoice-card-column-wrapper">
                {firstColumnContent}
              </div>
            </div> */}
            <div className="col">
              <div className="invoice-card-column-wrapper">
                {secondColumnContent}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

