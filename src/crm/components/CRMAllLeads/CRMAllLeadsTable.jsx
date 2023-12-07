import React, { useState } from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import {
  archiveConfirmation,
  assignToMeConfirmation
} from '../../utilities/helper/crmSwalConfirmations';
import Swal from 'sweetalert2';
import useCrmUpdate from '../../hooks/useCrmUpdate';
import { useNavigate } from 'react-router-dom';

const CRMAllLeadsTable = ({ data, dataLoading, refetch }) => {
  const navigate = useNavigate();
  //table columns define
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
      field: 'serviceInterest',
      headerName: <>Interested in</>
    },
    {
      field: 'details',
      headerName: <>Other Details</>
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Update"
            onClick={() => {
              navigate(`/crm-create-lead?leadsId=${row.id}`);
            }}>
            <i className="fa-solid fa-edit"></i>
          </button>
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
