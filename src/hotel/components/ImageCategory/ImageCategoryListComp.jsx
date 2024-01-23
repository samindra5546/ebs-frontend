import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import PageTitle from '../../../shared/components/Pagetitle';
import { useHotelQuery } from '../../api/hotelQueryClient';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';

export const ImageCategoryListComp = () => {
  const { data, isLoading, refetch } = useHotelQuery(
    ['image-category-list'],
    '/imageCategories'
  );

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
  ];

  function rowActionFn({ row }) {
    const navigate = useNavigate();
    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/image-category', {
              state: {
                id: row.original?.id,
                data: row.original
              }
            });
          }}
        />
        <DeleteAction
          title="Image Category"
          apiEndpoint={`/imageCategories`}
          id={row?.original?.id}
          refetch={refetch}
        />
      </div>
    );
  }

  return (
    <>
      <PageTitle activeMenu="List" motherMenu="Image Category" />
      <CreateOrBackToList path="/image-category" title="Create" />
      {!isLoading && (
        <CustomTable
          columns={columns}
          data={data}
          title="Image Category List"
        />
      )}
    </>
  );
};
