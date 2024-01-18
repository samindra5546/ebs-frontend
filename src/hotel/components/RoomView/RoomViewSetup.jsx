import React, { Fragment, useState } from 'react';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { RoomViewCreation } from './room-view-form-components/room-view-creation.component';
import { useLocation } from 'react-router-dom';

 const RoomViewSetup = () => {
  const { state } = useLocation();
  const visaService = state?.visaService;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !visaService?.id
            ? 'hotel-room-view-list / Room View Creation'
            : 'hotel-room-view-list / Room View Update'
        }
        motherMenu="hotel service"
      />
      <div className="mb-4">
        <CreateOrBackToList path="/hotel-room-view-list" title="Back to List" />
      </div>

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Room View Creation</h2>
        </div>
      </div>
      <div className="jodit-react-container">
        <RoomViewCreation
          state={state}
          formData={formData}
          setFormData={setFormData}
        />
      </div>
    </Fragment>
  );
};

export default RoomViewSetup;