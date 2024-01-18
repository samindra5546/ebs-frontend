import React, { Fragment } from 'react';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { RoomViewCreation } from './room-view-form-components/room-view-creation.component';

const RoomViewSetup = () => {
  return (
    <Fragment>
      <div className="mb-4">
        <CreateOrBackToList path="/hotel-room-view-list" title="Back to List" />
      </div>

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Room View Creation</h2>
        </div>
      </div>
      <div className="jodit-react-container">
        <RoomViewCreation />
      </div>
    </Fragment>
  );
};

export default RoomViewSetup;
