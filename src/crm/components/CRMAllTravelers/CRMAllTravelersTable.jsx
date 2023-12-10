import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter } from '../../../utilities/dateFormatter';

const CRMAllTravelersTable = ({ data, dataLoading, refetch }) => {
  const columns = [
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
    ,
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'phone',
      headerName: <>Phone Number</>
    },
    {
      field: 'nationality',
      headerName: <>Nationality</>
    },
    {
      field: 'passportNumber',
      headerName: <>Passport Number</>
    },
    {
      field: 'passportExpiryDate',
      headerName: <>Passport Expiry</>,
      renderCell: ({ value }) => <>{dateFormatter(value)}</>
    },
    {
      field: 'passportFileUrl',
      headerName: <>Passport Image</>,
      renderCell: ({ value }) => {
        return Boolean(value) ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center">
            View image
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'customer',
      headerName: <>Customer?</>,
      renderCell: ({ value }) => {
        return Boolean(value) ? <>{value}</> : 'N/A';
      }
    },
    {
      field: 'associatedCustomers',
      headerName: <>Associated Customers?</>,
      renderCell: ({ value }) => {
        return Boolean(value) ? <>{value}</> : 'N/A';
      }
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

export default CRMAllTravelersTable;
