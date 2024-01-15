import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelQuery } from '../../api/hotelQueryClient';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/CustomTable';

export const ChildPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useHotelQuery(
    ['hotel_child_policy_list'],
    `/childPolicies`
  );

  const childPolicyActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/hotel-child-policy', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            apiEndpoint={`/childPolicies`}
            title="Child Policy"
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const ChildPolicyColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Child Policy Title</span>
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Policy Method</span>,
      cell: (props) => <NestedCell props={props} type="policyTypeName" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>Fee</span>,
      cell: (props) => <NestedCell props={props} type="fee" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>From Age</span>,
      cell: (props) => <NestedCell props={props} type="ageFrom" />
    }),
    columnHelper.accessor('policyMethods', {
      header: () => <span>To Age</span>,
      cell: (props) => <NestedCell props={props} type="ageTo" />
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    }),
    columnHelper.accessor('id', {
      header: () => <span>Actions</span>,
      cell: childPolicyActionFn
    })
  ];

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
        activeMenu={'Child Policy List'}
        motherMenu="Child Policy"
        pageContent={'Child Policy List : Child Policy'}
      />

      <div className="mb-4">
        <CreateOrBackToList path={'/hotel-child-policy'} title={'Create'} />
      </div>
      {!isLoading && (
        <CustomTable
          columns={ChildPolicyColumns}
          data={data}
          title="Child Policy List"
        />
      )}
    </Fragment>
  );
};
