import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { useTourQuery } from '../../../tour/tour-api/tourQueryClient';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import {
  DeleteAction,
  EditAction
} from '../../../tour/components/common/CustomTourTableActions';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';

export const VisaTypeListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useTourQuery(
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
              navigate('/visa/visa-type-setup', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Package Tag"
            apiEndpoint={`/visaTypes`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const PackageTagColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Type Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Type Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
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
      header: () => <span>Actions</span>,
      cell: visaTypeActionFn
    })
  ];

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Package Tag List'}
        motherMenu="Policy"
        pageContent={'Package Tag List : Package Tag'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa/visa-type-setup')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={PackageTagColumns}
        data={data}
        title="Visa Type List"
      />
    </Fragment>
  );
};
