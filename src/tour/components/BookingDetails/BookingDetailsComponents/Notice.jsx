import React from 'react';
import { DetailsSection } from './DetailsSection';

export const Notice = ({ data }) => {
  return (
    data?.travelTips && (
      <DetailsSection
        title="Important Notice For Travellers"
        data={data?.travelTips}
      />
    )
  );
};

