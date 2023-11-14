import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../common/CustomTourTableActions';

const RefundPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const refundPolicyActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/refund-policy', {
              state: row?.original
            });
          }}
        />

        <DeleteAction
          apiEndpoint={`/refundPolicies/delete`}
          title={'Refund Policy'}
          id={row?.original.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const RefundPolicyColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Refund Policy Title</span>
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Refund Policy Type</span>,
      cell: (props) => <NestedCell props={props} type="policyTypeName" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Percentage</span>,
      cell: (props) => <NestedCell props={props} type="percentage" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Prior Days</span>,
      cell: (props) => <NestedCell props={props} type="priorDays" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Max. Refund Adjustment Days</span>,
      cell: (props) => <NestedCell props={props} type="adjustmentDays" />
    }),
    columnHelper.accessor('status', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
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

  const NestedCell = ({ props, type }) => {
    console.log(
      '🚀 ~ file: RefundPolicyListComponent.jsx:127 ~ NestedCell ~ props:',
      props
    );

    return (
      <>
        {props.getValue()?.map((policyMethod, idx) => (
          <div
            className={`d-flex py-2 gap-2 align-items-center justify-content-center ${
              idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
            }`}
            key={idx + 1}>
            {policyMethod[`${type}`]}
          </div>
        ))}
      </>
    );
  };
  return (
    <Fragment>
      <PageTitle
        activeMenu={'Refund Policy List'}
        motherMenu="Refund Policy"
        pageContent={'Refund Policy List : Refund Policy'}
      />

      <CreateOrBackToList path={'/refund-policy'} title={'Create'} />

      <CustomTourTableClient
        columns={RefundPolicyColumns}
        data={data?.content}
        title="Refund Policy List"
      />
    </Fragment>
  );
};

export default RefundPolicyListComponent;
