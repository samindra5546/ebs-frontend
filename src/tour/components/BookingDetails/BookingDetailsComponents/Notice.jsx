import React from 'react';
import { DetailsSection } from './DetailsSection';

export const Notice = ({ data }) => {
  return (
    // <div dangerouslySetInnerHTML={{ __html: data?.travelTips }} />
    <DetailsSection
      title="Important Notice For Travellers"
      data={data?.travelTips}
      // paragraphBlocks={[
      //   {
      //     header: 'E-Ticket Notice:',
      //     body: 'Carriage and other services provided by the carrier are subject to conditions of carriage which are here by incorporated by reference. These conditions may be obtained from the issuing carrier.'
      //   },
      //   {
      //     header: 'Passport/Visa/Health:',
      //     body: 'Please ensure that you have all the required travel documents for your entire journey - i.e. valid passport & necessary Visas - and that you have had the recommended vaccinations/immunizations for your destination(s).'
      //   }
      // ]}
    />
  );
};

