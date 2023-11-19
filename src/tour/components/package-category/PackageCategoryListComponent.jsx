import deleteConfirmation from '$tour/tour-utils/swal/delete-confirmation';
import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import TourPageTitle from '../common/TourPageTitle';

const PackageCategoryListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, refetch } = useTourQuery(
    ['package-category-list'],
    `/packageCategories/getAll?PageNumber=${1}&PageSize=${1000}`
  );

  const packageCategoryActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } = useTourDelete(
      `/packageCategories`,
      {
        onSuccess: () => {
          Swal.fire(
            'Deleted!',
            'Package Category Deleted Successfully',
            'success'
          );
          refetch();
        },
        onError: (response) => {
          Swal.fire('Error', response.response.data.message, 'error');
        }
      }
    );

    const deleteHandler = (id) => {
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            deleteMutate(id);
          }
        });
      }
    };

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => {
              console.log(tableInstance);
              navigate('/package-category', {
                state: tableInstance?.row?.original
              });
            }}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-pencil-alt"></i>
          </button>

          <button
            className="btn btn-danger shadow btn-xs sharp"
            onClick={() => {
              deleteHandler(tableInstance?.row?.original?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      </>
    );
  };

  const PackageCategoryColumns = [
    columnHelper.accessor('categoryName', {
      header: () => <span>Category Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Category Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('iconPath', {
      header: () => <span>Icon</span>,
      cell: (props) => (
        <>
          <img src={props.getValue()} alt="image" width={25} height={25} />
        </>
      )
    }),
    columnHelper.accessor('isApplicableForHajjUmrah', {
      header: () => <span>Is Hajj/Umrah</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Yes
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> No
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: packageCategoryActionFn
    })
  ];

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Package Category List'}
        motherMenu="Package Category"
        pageContent={'Package Category List : Package Category'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package-category')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={PackageCategoryColumns}
        data={data?.content}
        title="Package Category List"
      />
    </Fragment>
  );
};

export default PackageCategoryListComponent;
