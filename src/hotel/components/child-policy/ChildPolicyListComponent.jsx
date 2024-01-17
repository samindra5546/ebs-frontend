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

export const ChildPolicyListComponent = () => {
  const { data = [], isLoading, refetch } = useGetQuery(
    ['hotel_child_policy_list'],
    `/childPolicies`
  );

  const childPolicyActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/hotel-child-policy', {
              state: row?.original
            });
          }}
        />

        <DeleteAction
          apiEndpoint={`/childPolicies`}
          title="Child Policy"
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
      key: 'policyMethods',
      header: () => <span>Policy Type</span>,
      cell: (props) => <NestedCell props={props} type="policyTypeName" />
    },
    {
      key: 'policyMethods',
      header: () => <span>Fee in Amount</span>,
      cell: (props) => <NestedCell props={props} type="fee" />
    },
    {
      key: 'policyMethods',
      header: () => <span>From Age</span>,
      cell: (props) => <NestedCell props={props} type="ageFrom" />
    },
    {
      key: 'policyMethods',
      header: () => <span>To Age</span>,
      cell: (props) => <NestedCell props={props} type="ageTo" />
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
        activeMenu="Child Policy List"
        motherMenu="Child Policy"
        pageContent={"Child Policy List : Child Policy"}
      />

      <CreateOrBackToList path={'/hotel-child-policy'} refetch={refetch} />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Child Policy List"
      />
    </Fragment>
  );
};