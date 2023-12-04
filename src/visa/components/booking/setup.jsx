import React, { Fragment } from 'react';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';

const VisaBookingSetup = () => {
  return (
    <Fragment>
      <TourPageTitle
        activeMenu="Visa Service Booking"
        motherMenu="Visa Service"
      />
      <CreateOrBackToList path="/visa/booking-list/list" title="Back to List" />
    </Fragment>
  );
};

export default VisaBookingSetup;

