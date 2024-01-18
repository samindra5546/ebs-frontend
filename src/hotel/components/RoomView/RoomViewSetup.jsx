import React, { Fragment, useEffect, useState } from 'react';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { RoomViewCreation } from './room-view-form-components/room-view-creation.component';
import { useLocation } from 'react-router-dom';

const RoomViewSetup = () => {
  const { state } = useLocation();
  console.log(state?.data?.id, 'state');
  const visaService = state?.visaService;
  const [formData, setFormData] = useState({
    name: state ? state?.data?.name : '',
    description: state ? state?.data?.description : '',
    isActive: state ? state?.data?.isActive : true
  });
  console.log(formData, 'formData');

  // useEffect(() => {
  //   if (state) {
  //     roomViewUpdateHandler(state);
  //   }
  // }, [state]);

  // const roomViewUpdateHandler = (data) => {
  //   console.log('Updating formData with data:', data);
  //   if (data && data?.data) {
  //     setFormData({
  //       name: data?.data?.name || '',
  //       description: data?.data?.description || '',
  //       isActive: data?.data?.isActive ?? true
  //     });
  //   }
  // };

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
