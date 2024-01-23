import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
// import { useNavigate } from 'react-router-dom';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { ActiveInactive } from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';

const HotelLocationList = () => {
  const columnHelper = createColumnHelper();

  // const refundPolicyActionFn = ({ row }) => {
  //   const navigate = useNavigate();

  //   return (
  //     <div className="d-flex gap-1 justify-content-center">
  //       <EditAction
  //         onCLick={() => {
  //           navigate('/refund-policy', {
  //             state: row?.original
  //           });
  //         }}
  //       />

  //       <DeleteAction
  //         apiEndpoint={`/refundPolicies/delete`}
  //         title={'Refund Policy'}
  //         id={row?.original.id}
  //         refetch={refetch}
  //       />
  //     </div>
  //   );
  // };

  const HotelLocationListColumns = [
    columnHelper.accessor('locationName', {
      header: () => <span>Location Name</span>
    }),
    { id: 'countryName', header: () => <span>Country</span> },
    { id: 'cityName', header: () => <span>City</span> },
    { id: 'description', header: () => <span>Description</span> },
    { id: 'latitude', header: () => <span>Latitude</span> },
    { id: 'longitude', header: () => <span>Longitude</span> },
    columnHelper.accessor('weather', {
      header: () => <span>Weather</span>
    }),
    { id: 'localCurrency', header: () => <span>Local Currency</span> },
    { id: 'localLanguage', header: () => <span>Local Language</span> },

    columnHelper.accessor('status', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    }),
    columnHelper.accessor('id', {
      header: () => <span>Actions</span>
      // cell: refundPolicyActionFn
    })
  ];

  const {
    data: hotelLocation,
    isLoading,
    refetch
  } = useHotelQuery(['hotel-location-list'], `/location`);

  console.log({ hotelLocation });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Hotel Location List'}
        motherMenu="Hotel Location"
        pageContent={'Hotel Location List : Hotel Location'}
        // isBack
      />

      <CreateOrBackToList path={'/hotel-location'} />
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

