import React, { useState } from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import {
  handOverConfirmation,
  onHoldConfirmation,
  resolveConfirmation
} from '../../utilities/helper/crmSwalConfirmations';
import Swal from 'sweetalert2';
import useCrmUpdate from '../../hooks/useCrmUpdate';
import { useQuery } from '@tanstack/react-query';

const CRMMyOnHoldRequestsTable = ({ data, dataLoading, refetch }) => {
  const [supportId, setSupportId] = useState('');
  // Table Columns
  const columns = [
    {
      field: 'supportId',
      headerName: <>Support ID</>
    },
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
        return Boolean(value) ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center">
            View attachment
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'assignedTo',
      headerName: <>Assigned</>
    },
    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-primary me-1"></i> {row?.status}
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
            className="btn btn-success shadow btn-xs sharp me-1"
            title="Resolve"
            onClick={() => resolveRequestHandler(row?.supportId)}>
            <i className="fa-solid fa-thumbs-up"></i>
          </button>
        </div>
      )
    }
  ];

  //Resolve Request Mutation
  const { mutate: resolveRequestMutate } = useCrmUpdate({
    endpoint: `/api/Support/ResolvedSupportTicket/${supportId}`,
    onSuccess: ({ response }) => {
      setSupportId('');
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been resolved.',
        icon: 'success'
      });
    }
  });

  // resolve Handler
  const resolveRequestHandler = (suppportId) => {
    if (suppportId) {
      setSupportId(suppportId);
      resolveConfirmation().then((result) => {
        if (result.isConfirmed) {
          resolveRequestMutate(suppportId);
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

export default CRMMyOnHoldRequestsTable;
