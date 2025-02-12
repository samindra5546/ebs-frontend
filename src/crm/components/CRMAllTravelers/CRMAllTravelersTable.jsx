import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';

const CRMAllTravelersTable = ({ data, dataLoading, page, size }) => {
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
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            View image<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <div>N/A</div>
        );
      }
    },
    {
      field: 'isCustomer',
      headerName: <>Customer?</>,
      renderCell: ({ value }) => {
        return value ? 'Yes' : 'No';
      }
    },
    {
      field: 'associatedCustomers',
      headerName: <>Associated Customers?</>,
      renderCell: ({ value }) => {
        return value ? <>{value}</> : <>N/A</>;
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
