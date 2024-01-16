import React, { Fragment } from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';
import { useNavigate } from 'react-router-dom';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const HotelLocationList = () => {
  const hotelLocationtActionFn = ({ row }) => {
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
          title={'Hotel Location'}
          id={row?.original.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const columnsData = [
    {
      key: 'locationName',
      header: () => <span>Location Name</span>
    },
    { key: 'countryName', header: () => <span>Country</span> },
    {
      key: 'cityName',
      header: () => <span>City</span>
    },
    {
      key: 'description',
      header: () => <span>Description</span>
    },
    {
      key: 'latitude',
      header: () => <span>Latitude</span>
    },
    {
      key: 'longitude',
      header: () => <span>Longitude</span>
    },
    {
      key: 'weather',
      header: () => <span>Weather</span>
    },
    {
      key: 'localCurrency',
      header: () => <span>Local Currency</span>
    },
    {
      key: 'localLanguage',
      header: () => <span>Local Language</span>
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: hotelLocationtActionFn
    }
  ];
  const { columnData } = useTableColumn({ columnsData });

  const {
    data: hotelLocation,
    isLoading: hotelLocationLoading,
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
      {!hotelLocationLoading && (
        <CustomTable
          isLoading={hotelLocationLoading}
          columns={columnData}
          data={hotelLocation}
          title="Hotel Location List"
        />
      )}
    </Fragment>
  );
};

export default HotelLocationList;
