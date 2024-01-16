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

export const ImageCategoryListComp = () => {
  const { data, isLoading } = useHotelQuery(
    ['image-category-list'],
    '/imageCategories'
  );
  // const { deleteHandler } = useDeleteAction({
  //   deleteFn: hotelBackEnd.delete,
  //   apiEndpoint: '/imageCategories',
  //   title: 'Image Category'
  // });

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
        {/* <div
          className="d-flex gap-1 justify-content-center "
          onClick={() => deleteHandler(row.original?.id)}>
          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip placement="top" className="in" id="tooltip-top">
                Delete
              </Tooltip>
            }>
            <button className="btn btn-danger shadow btn-xs sharp">
              <i className="fa fa-trash"></i>
            </button>
          </OverlayTrigger>
        </div> */}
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
