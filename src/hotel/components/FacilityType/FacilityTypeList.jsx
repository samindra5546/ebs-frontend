import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { useGetQuery } from '../../../shared/api/Mutations';

export const FacilityTypeList = () => {
  const columnHelper = createColumnHelper();

  const {
    data: FacilityTypeListData = [],
    isLoading,
    refetch
  } = useGetQuery(['facility_type_list'], '/facilityType/getAll');

  const facilityTypeActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/hotel-facility-type', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Facility Type"
            apiEndpoint={`/facilityType`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const facilityTypeColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Type Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Type Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    }),

    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    }),
    columnHelper.accessor('id', {
      header: () => <span>Actions</span>,
      cell: facilityTypeActionFn
    })
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Facility Type List'}
        motherMenu="Hotel Service Configuration"
        pageContent={'Facility Type List : Facility Type'}
      />

      <CreateOrBackToList path={'/hotel-facility-type'} type="create" />

      <CustomTable
        isLoading={isLoading}
        columns={facilityTypeColumns}
        data={FacilityTypeListData}
        title="Facility Type List"
      />
    </Fragment>
  );
};

export default FacilityTypeList;
