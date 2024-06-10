import React from 'react';
import { DetailsCard } from './DetailsCard';

export const TourDetails = ({ data }) => {
  return (
    <div className="mx-4">
      <DetailsCard
        title="Tour Details"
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
        <p className="my-0 invoice-font-sm">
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

      <p className="my-0 mt-1 invoice-font-sm">{data?.tourCity}</p>

      <div className="w-50 mt-3">
        <div className="row gap-3">
          <div className="col">
            <p className="my-0 invoice-fw-medium text-nowrap">Duration</p>
            <p className="my-0 invoice-fw-medium text-nowrap">
              Number of Travelers
            </p>
          </div>
          <div className="col">
            <p className="my-0 invoice-font-sm">{data?.duration}</p>
            <p className="my-0 invoice-font-sm mt-1">{data?.travellerCount}</p>
          </div>
        </div>
      </div>

      <div className="mt-3">
        <p className="my-0 invoice-fw-medium text-nowrap">Tour Highlights</p>
        <div dangerouslySetInnerHTML={{ __html: data?.tourHighlights }} />
        {/* <ul className="invoice-disc-style-list invoice-font-sm">
          <li className="ms-4">
            3 Nights stay in above mention hotels of your choosing.
          </li>
          <li className="ms-4">Bed and breakfast included.</li>
          <li className="ms-4">Return Dubai airport transfer.</li>
          <li className="ms-4">Half day Dubai city tour.</li>
        </ul> */}
      </div>

      <div className="mt-3">
        <p className="my-0 invoice-fw-medium text-nowrap">
          Payment Instructions
        </p>
        <div dangerouslySetInnerHTML={{ __html: data?.paymentInstructions }} />
        {/* <p className="my-0 text-justify invoice-font-sm">
          80% of the fees will be refunded if the booking is canceled more than
          Thirty-Five (35) days before the beginning of the experience/tour.
          Refund will not be provided if the tour is cancelled less than
          Thirty-Five (35) days before the beginning of the experience/tour.
          Convenience fees and insurance fees are non-refundable and will be
          deducted from the paid amount. All refunds will be processed within
          five (5) working days
        </p> */}
      </div>

      <div className="mt-3">
        <p className="my-0 invoice-fw-medium text-nowrap">Remarks</p>
        <div dangerouslySetInnerHTML={{ __html: data?.remarks }} />
        {/* <p className="my-0 text-justify invoice-font-sm">
          Anyone above 10 years old is considered an adult and full price has to
          be paid for that traveler. Maximum one can stay with two adults in a
          single room.
        </p> */}
      </div>
    </div>
  );
}

