import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import Swal from 'sweetalert2';
import { createColumnHelper } from '@tanstack/react-table';
import {
  ActiveInactive,
  CreateOrBackToList,
  CustomCell,
  DeleteAction,
  EditAction
} from '../common/TableActionComponent';

const LocationListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, refetch } = useTourQuery(
    ['location-list'],
    `/locations?pageNumber=${1}&pageSize=${1000}`
  );

  const locationActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/location', {
                state: row?.original
              });
            }}
          />

          <DeleteAction
            apiEndpoint={`/locations`}
            title={'Location'}
            id={row?.original.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const LocationColumns = [
    columnHelper.accessor('locationName', {
      header: () => <span>Location Name</span>
    }),
    columnHelper.accessor('countryName', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>,
      cell: (props) => <CustomCell props={props} />
    }),
    columnHelper.accessor('latitude', {
      header: () => <span>Latitude</span>
    }),
    columnHelper.accessor('longitude', {
      header: () => <span>Longitude</span>
    }),
    columnHelper.accessor('weather', {
      header: () => <span>Weather Information</span>,
      cell: (props) => <CustomCell props={props} />
    }),
    columnHelper.accessor('localCurrency', {
      header: () => <span>Local Currency</span>
    }),
    columnHelper.accessor('localLanguage', {
      header: () => <span>Local Language</span>
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: locationActionFn
    })
  ];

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
