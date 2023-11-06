import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import Swal from 'sweetalert2';
import { createColumnHelper } from '@tanstack/react-table';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';

const ChildPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, refetch } = useTourQuery(
    ['child-policy-list'],
    `/childPolicies?page=1&size=1111`
  );

  const childPolicyActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } = useTourDelete(
      `/childPolicies/delete`,
      {
        onSuccess: () => {
          Swal.fire('Deleted!', 'Location Deleted Successfully', 'success');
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
              navigate('/child-policy', {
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

  const ChildPolicyColumns = [
    columnHelper.accessor('policyTitle', {
      header: () => <span>Child Policy Title</span>
    }),
    columnHelper.accessor('policyDescription', {
      header: () => <span>Child Policy Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('policyTypeValue', {
      header: () => <span>Child Policy Type</span>
    }),
    columnHelper.accessor('maxAge', {
      header: () => <span>Max Age (Up to Years)</span>
    }),
    columnHelper.accessor('feePercentage', {
      header: () => <span>Fee Percentage</span>,
      cell: (props) => (
        <>
          {props.getValue()} <span>%</span>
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
      cell: childPolicyActionFn
    })
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Child Policy List'}
        motherMenu="Child Policy"
        pageContent={'Child Policy List : Child Policy'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/child-policy')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={ChildPolicyColumns}
        data={data?.content}
        title="Child Policy List"
      />
    </Fragment>
  );
};

export default ChildPolicyListComponent;
