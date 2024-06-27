import React from 'react';

const BookingDetailsInfo = ({ title, data = {} }) => {
  return (
    <div className="row booking-info justify-content-between px-3">
      <div className="col-6">
        <div className="info-container">
          <div className="row gap-2 booking-info-row">
            <div className="col-3 invoice-fw-medium booking-info-col">
              <p className="col-3 invoice-fw-medium booking-info-col">
                Booking ID
              </p>
              <p className="col-3 invoice-fw-medium booking-info-col mt-0">
                Last Updated
              </p>
            </div>

            <div className="col-3 booking-info-col">
              <p className="col-4 booking-info-col">{data?.bookingId}</p>
              <p className="col-4 booking-info-col mt-0">{data?.bookingDate}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="col-6 fs-2 text-secondary d-flex justify-content-end align-items-center invoice-fw-medium">
        {title}
      </div>
    </div>
  );
};

export default BookingDetailsInfo;

