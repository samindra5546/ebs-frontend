import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import useTableColumn from '../../../shared/hooks/useTableColumn'
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions'
import { CustomTable } from '../../../shared/components/table/CustomTable'
import { useGetQuery } from '../../../shared/api/Mutations'

export const RefundPolicyListComponent = () => {
  const { data, isLoading, refetch } = useGetQuery(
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
      key: 'refundTypeName',
      header: () => <span>Refund Type</span>
    },
    {
      key: 'policyTypeName',
      header: () => <span>Policy Type</span>
    },
    {
      key: 'rangeFrom',
      header: () => <span>Range From</span>
    },
    {
      key: 'rangeTo',
      header: () => <span>Range To</span>
    },
    {
      key: 'unit',
      header: () => <span>Unit</span>
    },
    {
      key: 'refundPercentage',
      header: () => <span>Refund Percentage</span>
    },
    {
      key: 'penaltyPercentage',
      header: () => <span>Penalty Percentage</span>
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
