import React from 'react';
import { DetailsSection } from './DetailsSection';

export const Notice = ({ data }) => {
  return (
    <DetailsSection
      title="Important Notice For Travellers"
      data={
        data?.travelTips
          ? data?.travelTips + data?.tourNotice
          : data?.tourNotice
      } // tourNotice is a static data. It will always come in the response
    />
  );
};

