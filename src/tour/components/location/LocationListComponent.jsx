import React, { Fragment } from 'react';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import {
  CreateOrBackToList
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { LocationColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';

const LocationListComponent = () => {


  const { data, refetch } = useTourQuery(
    ['location-list'],
    `/locations?pageNumber=${1}&pageSize=${1000}`
  );

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Location List'}
        motherMenu="Location"
        pageContent={'Location List : Location'}
      />
      <CreateOrBackToList path="/location" title="Create" />
      <CustomTourTableClient
        columns={LocationColumns}
        data={data?.content}
        title="Location List"
      />
    </Fragment>
  );
};

export default LocationListComponent;
