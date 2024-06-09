import React from 'react';

const BookingDetailsInfo = ({ data = {} }) => {
  return (
    <div className="row booking-info justify-content-between px-3">
      <div className="col-6">
        <div className="info-container">
          <div className="row gap-2 booking-info-row">
            <div className="col-3 invoice-fw-medium booking-info-col">
              <p className="col-3 invoice-fw-medium booking-info-col">
                Booking ID
              </p>
              <p className="col-3 invoice-fw-medium booking-info-col">
                Last Updated
              </p>
            </div>

            <div className="col-3 booking-info-col">
              <p className="col-4 booking-info-col">{data?.data?.bookingId}</p>
              <p className="col-4 booking-info-col">
                {data?.data?.lastUpdated}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div
        className="col-6 fs-2 text-primary d-flex justify-content-end align-items-center"
        style={{ fontWeight: '600' }}>
        Tour
      </div>
    </div>
  );
};

export default BookingDetailsInfo;

