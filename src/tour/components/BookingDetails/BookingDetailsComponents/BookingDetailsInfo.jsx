import React from 'react';

const BookingDetailsInfo = ({ title, data = {} }) => {
  return (
    <div className="row booking-info justify-content-between px-3">
      <div className="col-6">
        <div className="info-container">
          <div className="row booking-info-row">
            <div className="col-3 pe-0 invoice-fw-medium booking-info-col">
              <p className="col-3 invoice-fw-medium booking-info-col">
                Booking ID
              </p>
              <p className="col-3 invoice-fw-medium booking-info-col mt-0">
                Date
              </p>
            </div>

            <div className="col-3 booking-info-col">
              <p className="col-4 booking-info-col">{data?.bookingId}</p>
              <p className="col-4 booking-info-col mt-0">{data?.bookingDate}</p>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{ fontSize: '1.4rem' }}
        className="col-6 d-flex justify-content-end align-items-end invoice-fw-medium invoice-theme-color">
        <span className="lh-1">{title}</span>
      </div>
    </div>
  );
};

export default BookingDetailsInfo;

