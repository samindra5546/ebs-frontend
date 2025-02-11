import React from 'react';
import { useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { CrmComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';

const CRMAllLeadsTable = ({ data, dataLoading, page, size }) => {
  const navigate = useNavigate();
  //table columns define
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'firstName',
      headerName: <>First Name</>
    },
    {
      field: 'lastName',
      headerName: <>Last Name</>
    },
    {
      field: 'dateOfBirth',
      headerName: <>Date of Birth</>,
      renderCell: ({ value }) => <>{dateFormatter(value)}</>
    },
    {
      field: 'gender',
      headerName: <>Gender</>
    },
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'phone',
      headerName: <>Phone Number</>
    },
    {
      field: 'createdDate',
      headerName: <>Created Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <span> - </span>
          {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'serviceInterest',
      headerName: <>Interested in</>
    },
    {
      field: 'details',
      headerName: <>Other Details</>
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={CrmComponentCode?.Update}>
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Update"
              onClick={() => {
                navigate(`/crm-all-leads/update?leadsId=${row.id}`);
              }}>
              <i className="fa-solid fa-edit"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />
      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default CRMAllLeadsTable;
