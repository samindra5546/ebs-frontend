import React, { useEffect, useState } from 'react';
import ContactInformation from './ContactInformation';

const VisaBookingDetailsHeader = ({ data = {} }) => {
  const [logo, setLogo] = useState();

  const convertToDataURL = async (source) => {
    const blob = await fetch(source).then((result) => result.blob());
    const dataUrl = await new Promise((resolve) => {
      let reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
    console.log('dataUrl', dataUrl);
    setLogo(dataUrl);
  };

  useEffect(() => {
    if (!data) return;
    convertToDataURL(data?.header?.companyLogoUrl);
  }, [data]);
  return (
    <div className="row align-items-center justify-content-between px-4">
      <div className="col">
        <img src={logo} alt="brand-logo" width={150} height={60} />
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

