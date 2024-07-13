import React from 'react';
import { DetailsCard } from './DetailsCard';

export const TourDetails = ({ data }) => {
  return (
    <div className="mx-4 no-break-in-print-mode break-avoid">
      <DetailsCard
        title="Holiday Details"
        data={data}
        firstColumnContent={<FirstColumn data={data} />}
        secondColumnContent={<SecondColumn data={data} />}
      />
    </div>
  );
};

function FirstColumn({ data }) {
  return (
    <div>
      <div>
        <p className="my-0 invoice-fw-medium text-nowrap">Journey Starts</p>
        <p className="my-0 invoice-font-sm">{data?.journeyStartDate}</p>
      </div>

      <div className="mt-3">
        <p className="my-0 invoice-fw-medium text-nowrap">Journey Ends</p>
        <p className="my-0 invoice-font-sm">{data?.returnDate}</p>
      </div>

      <div className="mt-3">
        <p className="my-0 invoice-fw-medium text-nowrap">Flight Info</p>
        <p className="my-0 invoice-font-sm text-nowrap">
          Flight {data?.withFlight ? '' : 'Not'} Included
        </p>
      </div>
    </div>
  );
}

function SecondColumn({ data }) {
  return (
    <div>
      <div className="d-flex justify-content-end">
        <a
          target="_blank"
          href={`https://www.firsttrip.com/tour/package/${data?.packageId}`}
          rel="noreferrer"
          style={{ color: '#0086FF', textDecoration: 'underline' }}>
          View Package Details
        </a>
      </div>
      <p className="my-0 mt-1 invoice-font-sm">
        {data?.tourCity}, {data?.tourCountry}
      </p>
      {(data?.duration || data?.travellerCount) && (
        <div className="mt-3">
          <div className="row gap-3">
            <div className="col-4">
              {data?.duration && (
                <p className="my-0 invoice-fw-medium">Duration</p>
              )}
              {data?.travellerCount && (
                <p className="my-0 invoice-fw-medium lh-base">
                  Number of Travelers
                </p>
              )}
            </div>
            <div className="col">
              <p className="my-0 invoice-font-sm">{data?.duration}</p>
              <p className="my-0 invoice-font-sm mt-1">
                {data?.travellerCount}
              </p>
            </div>
          </div>
        </div>
      )}

      {data?.tourHighlights && (
        <div className="mt-3">
          <p className="my-0 invoice-fw-medium text-nowrap">
            Holiday Highlights
          </p>
          <p className="my-0 text-justify invoice-font-sm">
            {data?.tourHighlights}
          </p>
        </div>
      )}
      {data?.paymentInstructions && (
        <div className="mt-3">
          <p className="my-0 invoice-fw-medium text-nowrap">
            Payment Instructions
          </p>
          <p className="my-0 text-justify invoice-font-sm">
            {data?.paymentInstructions}
          </p>
        </div>
      )}
      {data?.remarks && (
        <div className="mt-3">
          <p className="my-0 invoice-fw-medium text-nowrap">Remarks</p>
          <p className="my-0 text-justify invoice-font-sm">{data?.remarks}</p>
        </div>
      )}
    </div>
  );
}

