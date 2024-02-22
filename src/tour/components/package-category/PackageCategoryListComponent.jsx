import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useDeleteMutation, useGetQuery } from '../../../shared/api/Mutations';
import { deleteConfirmation } from '../../../shared/utils/swal';
import {
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const PackageCategoryListComponent = () => {
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useGetQuery(
    ['package_category_list'],
    `/packageCategories`
  );

  const packageCategoryActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } =
      useDeleteMutation(`/packageCategories`, {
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
      });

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
          <EditAction
            onCLick={() => {
              navigate('/package-category-list/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Package Category"
            apiEndpoint={`/packageCategories`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    { key: 'categoryName', header: () => <span>Category Name</span> },
    {
      key: 'description',
      header: () => <span>Category Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    {
      key: 'iconPath',
      header: () => <span>Icon</span>,
      cell: (props) => (
        <>
          <img src={props.getValue()} alt="image" width={25} height={25} />
        </>
      )
    },
    {
      key: 'isApplicableForHajjUmrah',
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
    },
    {
      key: 'isActive',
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
    },
    {
      key: 'id',
      header: () => <span>Actions</span>,
      cell: packageCategoryActionFn
    }
  ];

  const { columnData: packageCategoryColumn } = useTableColumn({
    columnsData
  });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Package Category List'}
        motherMenu="Package Category"
        pageContent={'Package Category List : Package Category'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package-category-list/create')}>
          {'Create'}
        </button>
      </div>

      <CustomTable
        isLoading={isLoading}
        columns={packageCategoryColumn}
        data={data}
        title="Package Category List"
      />
    </Fragment>
  );
};

export default PackageCategoryListComponent;
