import React from 'react';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../utilities/dateFormatter';

const CRMContactInquiryTable = ({ data, dataLoading, page, size }) => {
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
      field: 'subject',
      headerName: 'Institution'
    },
    {
      field: 'message'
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

export default CRMContactInquiryTable;
