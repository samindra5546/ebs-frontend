import React from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import CustomTable from '../../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../Common/TableComponents/TablePagination';

export default function EmiConfigurationTable({
  data,
  dataLoading,
  page,
  size,
  configId: configIdFromParent,
  setConfigId: setConfigIdFromParent
}) {
  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bankInfoName'
    },
    {
      field: 'validFrom',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'validTo',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'inActiveDate',
      renderCell: ({ value }) => (value ? prettyDateTime(value, true) : 'N/A')
    },
    {
      field: 'isActive',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'emiConfigurationDetails',
      renderCell: ({ value }) => (
        <div className="flex flex-col">
          {value?.map((item) => (
            <div className="flex flex-col  border p-2" key={item?.id}>
              <p className="mb-0">
                <span>Month:</span>
                &nbsp; {item?.month}
              </p>
              <p className="mb-0">
                <span>Bank Charge Rate:</span>
                &nbsp; {item?.bankChargeRate}
              </p>
              <p className="mb-0">
                <span>Applicable Charge Rate:</span>
                &nbsp; {item?.applicableChargeRate}
              </p>
            </div>
          ))}
        </div>
      )
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                onClick={() => setConfigIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={configIdFromParent === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <CustomTable
        columns={tableColumns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
}
