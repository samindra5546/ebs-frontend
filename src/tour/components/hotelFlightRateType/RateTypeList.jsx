import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const RateTypeList = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useGetQuery(
    ['propertyRateType_list'],
    `/propertyRateType`
  );
  console.log('🚀 ~ RateTypeList ~ data:', data);

  const rateTypeActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/hf-rate-type/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Visa Type"
            apiEndpoint={`/propertyRateType`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'code',
      header: () => <span>Type Code</span>,
      cell: (p) => (
        <div className="d-flex justify-content-center"> {p.getValue()} </div>
      )
    },
    {
      key: 'title',
      header: () => <span>Title</span>,
      cell: (p) => (
        <div className="d-flex justify-content-center"> {p.getValue()} </div>
      )
    },
    {
      key: 'isActive',
      header: () => <span>Active</span>,
      cell: (p) => <ActiveInactive props={p} />
    },
    {
      key: 'id',
      header: () => <span>Actions</span>,
      cell: rateTypeActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Rate Type List'}
        motherMenu="HF Configuration"
        // pageContent={'Visa Type List : Visa Service Configuration'}
      />

      <CreateOrBackToList path={'/hf-rate-type/create'} type={'create'} />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Rate Type List"
      />
    </Fragment>
  );
};

export default RateTypeList;
