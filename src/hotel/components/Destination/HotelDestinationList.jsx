import React, { Fragment } from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  EditAction,
  DeleteAction
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useNavigate } from 'react-router-dom';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { useGetQuery } from '../../../shared/api/Mutations';

const HotelDestinationList = () => {
  const hotelDestinationActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/hotel-destination', {
              state: row?.original
            });
          }}
        />
        <DeleteAction
          apiEndpoint={`/destination`}
          title={'Hotel Destination'}
          id={row?.original.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const columnsData = [
    {
      key: 'name',
      header: () => <span>Destination Name</span>
    },
    { key: 'countryName', header: () => <span>Country</span> },
    {
      key: 'cityName',
      header: () => <span>City</span>
    },
    {
      key: 'stateName',
      header: () => <span>District/State/Province</span>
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
      cell: hotelDestinationActionFn
    }
  ];
  const { columnData : destinationColumn } = useTableColumn({ columnsData });

  const {
    data: hotelDestination,
    isLoading: hotelDestinationLoading,
    refetch
  } = useGetQuery(['hotel-destination-list'], `/destination`);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Hotel Destination List'}
        motherMenu="Hotel Destination"
        pageContent={'Hotel Destination List : Hotel Destination'}
        // isBack
      />

      <CreateOrBackToList path={'/hotel-destination'} type="create" />

      <CustomTable
        isLoading={hotelDestinationLoading}
        columns={destinationColumn}
        data={hotelDestination}
        title="Hotel Destination List"
      />
    </Fragment>
  );
};

export default HotelDestinationList;
