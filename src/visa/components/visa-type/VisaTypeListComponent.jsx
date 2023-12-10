import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import {
  DeleteAction,
  EditAction
} from '../../../tour/components/common/CustomTourTableActions';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import { useVisaQuery } from '../../visa-api/visaQueryClient';

export const VisaTypeListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useVisaQuery(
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
        activeMenu={'Visa Type List'}
        motherMenu="Visa Service Configuration"
        pageContent={'Visa Type List : Visa Service Configuration'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa/visa-type-setup')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={visaTypeColumns}
        data={data}
        title="Visa Type List"
      />
    </Fragment>
  );
};
