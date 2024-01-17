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



//   const { mutate: deleteMutate, isLoading: deleteLoading } = useDeleteMutation(
//     apiEndpoint,
//     {
//       onSuccess: () => {
//         Swal.fire('Deleted!', `${title} Deleted Successfully`, 'success');
//         !!refetch && refetch();
//       },
//       onError: (response) => {
//         Swal.fire('Error', response.response.data.message, 'error');
//       }
//     }
//   );

//   const deleteHandler = (id) => {
//     if (id) {
//       deleteConfirmation().then((result) => {
//         if (result.isConfirmed) {
//           deleteMutate(id);
//         }
//       });
//     }
//   };

//   return (
//     <div
//       className="d-flex gap-1 justify-content-center "
//       onClick={() => deleteHandler(id)}>
//       <OverlayTrigger
//         placement="top"
//         overlay={
//           <Tooltip placement="top" className="in" id="tooltip-top">
//             Delete
//           </Tooltip>
//         }>
//         <button className="btn btn-danger shadow btn-xs sharp">
//           <i className="fa fa-trash"></i>
//         </button>
//       </OverlayTrigger>
//     </div>
//   );
// };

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
    data: hotelLocation = [],
    isLoading: hotelLocationLoading,
    refetch
  } = useGetQuery(['hotel-location-list'], `/location`);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Hotel Location List'}
        motherMenu="Hotel Location"
        pageContent={'Hotel Location List : Hotel Location'}
        // isBack
      />

      <CreateOrBackToList path={'/hotel-location'} type="create" />

      <CustomTable
        isLoading={hotelLocationLoading}
        columns={columnData}
        data={hotelLocation}
        title="Hotel Location List"
      />
    </Fragment>
  );
};

export default HotelLocationList;
