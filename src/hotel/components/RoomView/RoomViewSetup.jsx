import React, { Fragment } from 'react';
import { RoomViewCreation } from './room-view-form-components/room-view-creation.component';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';

const RoomViewSetup = () => {
  return (
    <Fragment>
      <div className="mb-4">
      <CreateOrBackToList path="/hotel-room-view-list" type="Back to List" />
      </div>

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Room View Creation</h2>
        </div>
      </div>
      <div>
        <RoomViewCreation />
      </div>
    </Fragment>
  );
};

export default RoomViewSetup;
