import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import { useGetQuery } from '../../../shared/api/Mutations';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import PageTitle from '../../../shared/components/Pagetitle';

const RefundPolicyListComponent = () => {
  const refundPolicyActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/refund-policy-list/create', {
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

  const columnsData = [
    { key: 'name', header: () => <span>Refund Policy Title</span> },
    {
      key: 'policyMethods',
      header: () => <span>Refund Policy Type</span>,
      cell: (props) => <NestedCell props={props} type="policyTypeName" />
    },
    {
      key: 'policyMethods',
      header: () => <span>Percentage</span>,
      cell: (props) => <NestedCell props={props} type="percentage" />
    },
    {
      key: 'policyMethods',
      header: () => <span>Prior Days</span>,
      cell: (props) => <NestedCell props={props} type="priorDays" />
    },
    {
      key: 'policyMethods',
      header: () => <span>Max. Refund Adjustment Days</span>,
      cell: (props) => <NestedCell props={props} type="adjustmentDays" />
    },
    {
      key: 'status',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    {
      key: 'id',
      header: () => <span>Actions</span>,
      cell: refundPolicyActionFn
    }
  ];

  const { columnData: refundPolicyColumn } = useTableColumn({ columnsData });

  const { data, isLoading, refetch } = useGetQuery(
    ['refund-policy-list'],
    `/refundPolicies`
  );

  const NestedCell = ({ props, type }) => {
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

      <CreateOrBackToList
        path={'/refund-policy-list/create'}
        title={'Create'}
      />

      <CustomTable
        isLoading={isLoading}
        columns={refundPolicyColumn}
        data={data}
        title="Refund Policy List"
      />
    </Fragment>
  );
};

export default RefundPolicyListComponent;
