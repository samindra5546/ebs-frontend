import React, { useState } from 'react';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { useForm } from 'react-hook-form';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';

export const BookingPayment = ({bookingId, selectedPackage}) => {
  const columnHelper = createColumnHelper();
  const [claimAmount, setClaimAmount] = useState(null);

  const paymentActionFn = (tableInstance) => {

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => {}}
            // className="btn btn-primary shadow btn-xs sharp me-1"
            >
            Email
          </button>
          {/* <button
            onClick={() => {
              navigate('/child-policy', {
                state: tableInstance?.row?.original
              });
            }}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-pencil-alt"></i>
          </button> */}

          {/* <button
            className="btn btn-danger shadow btn-xs sharp"
            onClick={() => {
              deleteHandler(tableInstance?.row?.original?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button> */}
        </div>
      </>
    );
  };

  const PaymentColumns = [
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
      cell: paymentActionFn
    })
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Payment Claim</h4>
      </div>
      <div className="card-body">
        <div className="form-validation">
          <div className="row">
            <div className="col-xl-6">
              <AppTourReadonlyInput
                data={bookingId}
                label="Booking ID"
                isRequired
                dimmed
              />
            </div>
            <div className="col-xl-6">
              <AppTourReadonlyInput
                data={selectedPackage?.name}
                label="Package Name"
                isRequired
                dimmed
              />
            </div>
          </div>
          {/* <CustomTourTableClient
            columns={PaymentColumns}
            data={data?.content}
            title="Child Policy List"
          /> */}
        </div>
      </div>
    </div>
  );
};
