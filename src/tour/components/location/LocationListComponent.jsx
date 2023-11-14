import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import {
  ActiveInactive,
  CreateOrBackToList,
  CustomCell,
  DeleteAction,
  EditAction
} from '../common/CustomTourTableActions';
import { LocationColumns } from '../common/CustomTourTableColumns';

const LocationListComponent = () => {


  const { data, refetch } = useTourQuery(
    ['location-list'],
    `/locations?pageNumber=${1}&pageSize=${1000}`
  );

  return (
    <Fragment>
      <PageTitle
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
