import React from 'react';
import ContactInformation from './ContactInformation';

const VisaBookingDetailsHeader = ({ data = {} }) => {
  return (
    <div className="row align-items-center justify-content-between px-4">
      <div className="col">
        <img
          src={data?.header?.companyLogoUrl}
          alt="brand-logo"
          width={150}
          height={60}
        />
      </div>
      <div className="col">
        <h3 className="header-tag">Booking Details</h3>
      </div>
      <div className="col row gap-1">
        <ContactInformation data={data} />
      </div>
    </div>
  );
};

export default VisaBookingDetailsHeader;

