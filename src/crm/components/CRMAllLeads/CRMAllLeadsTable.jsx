import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter } from '../../../utilities/dateFormatter';

const CRMAllLeadsTable = ({ data, dataLoading }) => {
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
      field: 'interestedIn',
      headerName: <>Interested in</>
    },
    {
      field: 'otherDetails',
      headerName: <>Other Details</>
    }
  ];
  return (
    <div className="table-container">
      <CustomTable columns={columns} data={data} tableLoading={dataLoading} />
      <TablePagination totalPages={1} totalRecords={10} />
    </div>
  );
};

export default CRMAllLeadsTable;
