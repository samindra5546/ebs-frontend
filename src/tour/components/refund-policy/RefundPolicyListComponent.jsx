import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import Swal from 'sweetalert2';
import TourPageTistle from '../common/TourPageTitle';
import TourPageTitle from '../common/TourPageTitle';
import deleteConfirmation from '$tour/tour-utils/swal/delete-confirmation';

const RefundPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const refundPolicyActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } = useTourDelete(
      `/refundPolicies/delete`,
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

  const RefundPolicyColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Refund Policy Title</span>
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Refund Policy Type</span>,
      cell: (props) => (
        <>
          {props.getValue()?.map((policyMethod, idx) => (
            <td
              className={`d-block align-items-center ${
                idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
              }`}
              key={idx + 1}>
              {policyMethod?.policyTypeName}
            </td>
          ))}
        </>
      )
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Percentage</span>,
      cell: (props) => (
        <>
          {props.getValue()?.map((policyMethod, idx) => (
            <td
              className={`d-block align-items-center ${
                idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
              }`}
              key={idx + 1}>
              {policyMethod?.percentage}%
            </td>
          ))}
        </>
      )
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Prior Days</span>,
      cell: (props) => (
        <>
          {props.getValue()?.map((policyMethod, idx) => (
            <td
              className={`d-block align-items-center ${
                idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
              }`}
              key={idx + 1}>
              {policyMethod?.priorDays}
            </td>
          ))}
        </>
      )
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Max. Refund Adjustment Days</span>,
      cell: (props) => (
        <>
          {props.getValue()?.map((policyMethod, idx) => (
            <td
              className={`d-block align-items-center ${
                idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
              }`}
              key={idx + 1}>
              {policyMethod?.adjustmentDays}
            </td>
          ))}
        </>
      )
    }),
    columnHelper.accessor('status', {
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
      cell: refundPolicyActionFn
    })
  ];

  const { data, refetch } = useTourQuery(
    ['refund-policy-list'],
    `/refundPolicies?page=1&size=1111`
  );
  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Refund Policy List'}
        motherMenu="Refund Policy"
        pageContent={'Refund Policy List : Refund Policy'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/refund-policy')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={RefundPolicyColumns}
        data={data?.content}
        title="Refund Policy List"
      />
    </Fragment>
  );
};

export default RefundPolicyListComponent;
