import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import useTableColumn from '../../../shared/hooks/useTableColumn'
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction,
  NestedCell
} from '../../../shared/components/table/CustomTableActions'
import { CustomTable } from '../../../shared/components/table/CustomTable'
import { useGetQuery } from '../../../shared/api/Mutations'

export const RefundPolicyListComponent = () => {
  const { data = [], isLoading, refetch } = useGetQuery(
    ['hotel_refund_policy_list'],
    `/refundPolicies`
  );

  const childPolicyActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/hotel-refund-policy', {
              state: row?.original
            });
          }}
        />

        <DeleteAction
          apiEndpoint={`/refundPolicies`}
          title="Refund Policy"
          id={row?.original?.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const columnsData = [
    {
      key: 'name',
      header: () => <span>Policy Name</span>
    },
    {
      key: 'policyDetails',
      header: () => <span>Policy Type</span>,
      cell: (props) => <NestedCell props={props} type="policyTypeName" />
    },
    {
      key: 'policyDetails',
      header: () => <span>Refund Percentage(%)</span>,
      cell: (props) => <NestedCell props={props} type="refundPercentage" />
    },
    {
      key: 'policyDetails',
      header: () => <span>Prior Days From</span>,
      cell: (props) => <NestedCell props={props} type="priorDaysFrom" />
    },
    {
      key: 'policyDetails',
      header: () => <span>Prior Days To</span>,
      cell: (props) => <NestedCell props={props} type="priorDaysTo" />
    },
    {
      key: 'policyDetails',
      header: () => <span>Max Adjustment Days</span>,
      cell: (props) => <NestedCell props={props} type="maxAdjustmentDays" />
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: childPolicyActionFn
    }
  ];
  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu="Refund Policy List"
        motherMenu="Refund Policy"
        pageContent={"Refund Policy List : Refund Policy"}
      />

      <CreateOrBackToList path={'/hotel-refund-policy'} refetch={refetch} />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Refund Policy List"
      />
    </Fragment>
  );
};
