import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomTable } from '../../../shared/components/CustomTable';
import {
  CreateOrBackToList,
  EditAction
} from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';

export const PropertyTypeListComp = () => {
  const { data, isLoading } = useHotelQuery(
    ['property-type-list'],
    '/propertyTypes'
  );

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('propertyTypeName', {
      header: () => <span>Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>
    }),
    columnHelper.accessor('status', {
      header: () => <span>Status</span>
    }),
    columnHelper.accessor('status', {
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
          navigate('/property-type', {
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
      <PageTitle activeMenu="List" motherMenu="Property Type" />
      <CreateOrBackToList path="/property-type" title="Create" />
      {!isLoading && (
        <CustomTable columns={columns} data={data} title="Property Type List" />
      )}
    </>
  );
};
