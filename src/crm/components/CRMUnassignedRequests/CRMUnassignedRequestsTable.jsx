import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import { archiveConfirmation } from '../../utilities/helper/crmSwalConfirmations';
import Swal from 'sweetalert2';
import useCrmUpdate from '../../hooks/useCrmUpdate';

const CRMUnassignedRequestsTable = ({ data, dataLoading, refetch }) => {
  // Table Columns
  const columns = [
    {
      field: 'customerId',
      headerName: <>Customer ID</>
    },
    {
      field: 'createdOn',
      headerName: <>Generated on</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },
    {
      field: 'supportId',
      headerName: <>Support ID</>
    },
    {
      field: 'serviceName',
      headerName: <>service</>
    },
    {
      field: 'supportTypeName',
      headerName: <>Support Type</>
    },
    {
      field: 'supportDescription',
      headerName: <>Support Description</>
    },
    {
      field: 'attachmentUrl',
      headerName: <>attachment</>,
      renderCell: ({ value }) => {
        return (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center">
            View attachment
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        );
      }
    },
    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-warning me-1"></i> {row?.status}
          </div>
        );
      }
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Assign to me">
            <i className="fa-solid fa-user-check"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp me-1"
            title="Archive"
            onClick={() => archiveHandler(row?.supportId)}>
            <i class="fa-solid fa-inbox"></i>
          </button>
        </div>
      )
    }
  ];

  //Archive Mutation
  const { mutate: archiveMutate } = useCrmUpdate({
    endpoint: '',
    onSuccess: ({ response }) => {
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been Archived.',
        icon: 'success'
      });
    }
  });

  // Archive Handler
  const archiveHandler = (suppportId) => {
    console.log(suppportId);
    if (suppportId) {
      archiveConfirmation().then((result) => {
        if (result.isConfirmed) {
          archiveMutate(suppportId);
        }
      });
    }
  };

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

export default CRMUnassignedRequestsTable;
