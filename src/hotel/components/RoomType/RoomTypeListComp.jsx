import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomTable } from '../../../shared/components/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  EditAction
} from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';

export const RoomTypeListComp = () => {
  const { data, isLoading } = useHotelQuery(['room-type-list'], '/roomTypes');

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('name', {
      header: () => <span>Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: rowActionFn
    })
    // { id: 'countryName', header: () => <span>Country</span> },
  ];

  function rowActionFn({ row }) {
    const navigate = useNavigate();
    return (
      <EditAction
        onCLick={() => {
          navigate('/room-type', {
            state: {
              id: row.original?.id,
              data: row.original
            }
          });
        }}
      />
    );
  }

  return (
    <>
      <PageTitle activeMenu="List" motherMenu="Room Type" />
      <CreateOrBackToList path="/room-type" title="Create" />
      {!isLoading && (
        <CustomTable columns={columns} data={data} title="Room Type List" />
      )}
    </>
  );
};
