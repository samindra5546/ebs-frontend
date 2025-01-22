import React from 'react';
import { DetailsSection } from '../../../../tour/components/BookingDetails/BookingDetailsComponents/DetailsSection';

export const VisaNotice = ({ data }) => {
  return (
    <DetailsSection
      title="Important Notice For Travellers"
      data={data?.visaNotice}
      // contentIndent
      spaceBetween
    />
  );
};
