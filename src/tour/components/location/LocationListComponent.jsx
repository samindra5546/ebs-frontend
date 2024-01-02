import React, { Fragment, useEffect } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient'; // import { LocationColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';
import { useNavigate } from 'react-router-dom';
import TableCellLargeText from '../common/TableCellLargeText';

const LocationListComponent = () => {
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useTourQuery(
    ['location-list'],
    `/locations`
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
            id={row?.original?.id}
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
    columnHelper.accessor('country.name', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('city.cityName', {
      header: () => <span>City</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    }),
    columnHelper.accessor('latitude', {
      header: () => <span>Latitude</span>
    }),
    columnHelper.accessor('longitude', {
      header: () => <span>Longitude</span>
    }),
    columnHelper.accessor('weather', {
      header: () => <span>Weather Information</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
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

  useEffect(() => {
    refetch();
  }, []);

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Location List'}
        motherMenu="Location"
        pageContent={'Location List : Location'}
      />
      <CreateOrBackToList path="/location" title="Create" refetch={refetch} />
      {!isLoading && (
        <CustomTourTableClient
          columns={LocationColumns}
          data={data}
          title="Location List"
          refetch={refetch}
        />
      )}
    </Fragment>
  );
};

export default LocationListComponent;
