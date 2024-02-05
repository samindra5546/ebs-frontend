import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const ChildPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useGetQuery(
    ['child-policy-list'],
    `/childPolicies`
  );

  const childPolicyActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/child-policy', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            apiEndpoint={`/childPolicies/delete`}
            title="Child Policy"
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    { key: 'policyTitle', header: () => <span>Child Policy Title</span> },
    { key: 'policyTypeValue', header: () => <span>Child Policy Type</span> },
    { key: 'maxAge', header: () => <span>Max Age (Up to Years)</span> },
    {
      key: 'feePercentage',
      header: () => <span>Fee Percentage</span>,
      cell: (props) => (
        <>
          {props.getValue()} <span>%</span>
        </>
      )
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    { key: 'id', header: () => <span>Actions</span>, cell: childPolicyActionFn }
  ];

  const { columnData : childPolicyColumn } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Child Policy List'}
        motherMenu="Child Policy"
        pageContent={'Child Policy List : Child Policy'}
      />

      <div className="mb-4">
        <CreateOrBackToList path={'/child-policy'} type={'create'} />
      </div>

      <CustomTable
        isLoading={isLoading}
        columns={childPolicyColumn}
        data={data}
        title="Child Policy List"
      />
    </Fragment>
  );
};

export default ChildPolicyListComponent;
