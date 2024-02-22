import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { useGetQuery } from '../../../shared/api/Mutations';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  EditAction,
  TableCellLargeText,
  DeleteAction,
  CreateOrBackToList
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';

export const VisaTypeListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useGetQuery(
    ['visa_type_list'],
    `/visaTypes`
  );

  const visaTypeActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/visa-type-list/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Visa Type"
            apiEndpoint={`/visaTypes`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const visaTypeColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Type Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Type Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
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
      header: () => <span>Actions</span>,
      cell: visaTypeActionFn
    })
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Visa Type List'}
        motherMenu="Visa Service Configuration"
        pageContent={'Visa Type List : Visa Service Configuration'}
      />

      <CreateOrBackToList path={'/visa-type-list/create'} type={"create"} />
{/* 
      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa-type-list/setup')}>
          {'Create'}
        </button>
      </div> */}

      <CustomTable
        isLoading={isLoading}
        columns={visaTypeColumns}
        data={data}
        title="Visa Type List"
      />
    </Fragment>
  );
};
