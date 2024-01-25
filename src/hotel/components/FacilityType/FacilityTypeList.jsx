import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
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
import useTableColumn from '../../../shared/hooks/useTableColumn';

export const FacilityTypeList = () => {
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

  const columnsData = [
    {
      key: 'name',
      header: () => <span>Type Name</span>
    },
    {
      key: 'description',
      header: () => <span>Type Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (p) => <ActiveInactive props={p} />
    },
    {
      key: 'id',
      header: () => <span>Actions</span>,
      cell: facilityTypeActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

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
        columns={columnData}
        data={FacilityTypeListData}
        title="Facility Type List"
      />
    </Fragment>
  );
};

export default FacilityTypeList;
