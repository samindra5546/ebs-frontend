import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import Swal from 'sweetalert2';
import { createColumnHelper } from '@tanstack/react-table';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import {
  ActiveInactive,
  CreateOrBackToList,
  CustomCell,
  DeleteAction,
  EditAction
} from '../common/CustomTourTableActions';

const ChildPolicyListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, refetch } = useTourQuery(
    ['child-policy-list'],
    `/childPolicies?page=1&size=1111`
  );

  const childPolicyActionFn = (tableInstance) => {
    const navigate = useNavigate();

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

  const ChildPolicyColumns = [
    columnHelper.accessor('policyTitle', {
      header: () => <span>Child Policy Title</span>
    }),
    columnHelper.accessor('policyDescription', {
      header: () => <span>Child Policy Description</span>,
      cell: (props) => <CustomCell props={props} />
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
      cell: (props) => <ActiveInactive props={props} />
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

      <CreateOrBackToList path={'/child-policy'} title={'Create'} />

      <CustomTourTableClient
        columns={ChildPolicyColumns}
        data={data?.content}
        title="Child Policy List"
      />
    </Fragment>
  );
};

export default ChildPolicyListComponent;
