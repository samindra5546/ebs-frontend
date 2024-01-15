import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
// import { useNavigate } from 'react-router-dom';
import { CustomTable } from '../../../shared/components/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';
import { useNavigate } from 'react-router-dom';

const HotelLocationList = () => {
  const columnHelper = createColumnHelper();

  const historyListActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/hotel-location', {
              state: row?.original
            });
          }}
        />

        <DeleteAction
          apiEndpoint={`/location`}
          title={'History Location'}
          id={row?.original.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const HotelLocationListColumns = [
    columnHelper.accessor('locationName', {
      header: () => <span>Location Name</span>
    }),
    columnHelper.accessor('countryName', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('cityName', {
      header: () => <span>City</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>
    }),
    columnHelper.accessor('latitude', {
      header: () => <span>Latitude</span>
    }),
    columnHelper.accessor('longitude', {
      header: () => <span>Longitude</span>
    }),
    columnHelper.accessor('weather', {
      header: () => <span>Weather</span>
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
      header: () => <span>Actions</span>,
      cell: historyListActionFn
    })
  ];

  const {
    data: hotelLocation,
    isLoading,
    refetch
  } = useHotelQuery(['hotel-location-list'], `/location`);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Hotel Location List'}
        motherMenu="Hotel Location"
        pageContent={'Hotel Location List : Hotel Location'}
        // isBack
      />

      <CreateOrBackToList path={'/hotel-location'} title={'Create'} />
      {!isLoading && (
        <CustomTable
          columns={HotelLocationListColumns}
          data={hotelLocation}
          title="Hotel Location List"
        />
      )}
    </Fragment>
  );
};

export default HotelLocationList;

