import React from 'react';

const BookingDetailsHeader = ({ data = {} }) => {
  return (
    <div className="row align-items-center justify-content-between px-4">
      <div className="col">
        <div className="d-flex justify-content-end">
          <a href="https://www.firsttrip.com/" target="_blank" rel="noreferrer">
            www.firsttrip.com
          </a>
        </div>
        <img
          src={data?.header?.companyLogoUrl}
          alt="brand-logo"
          width={150}
          height={60}
        />
      </div>
      {/* <div className="col">
        <h3 className="header-tag">Booking Details</h3>
      </div>
      <div className="col row gap-1">
        <ContactInformation data={data} />
      </div> */}
    </div>
  );
};

export default BookingDetailsHeader;

