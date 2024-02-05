import React, { useState } from 'react';
import AccCustomTable from '../../common/AccTableComponents/AccCustomTable';
import AccTablePagination from '../../common/AccTableComponents/AccTablePagination';
import TransactionReportModal from './TransactionReportModal';
import { dateFormatter } from '../../../../utilities/dateFormatter';

const TransactionReportsTable = ({ data, dataLoading, page, size }) => {
  const [transactionId, setTransactionId] = useState('');
  const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'genParticular',
      headerName: 'Particulars',
      headerClasses: ' sticky-col-left',
      bodyClasses: ' sticky-col-left'
    },
    {
      headerName: 'Voucher Type',
      field: 'voucherCategoryName',
      renderCell: ({ row }) => {
        return row?.voucherCategoryName ?? 'N/A';
      }
    },
    {
      field: 'transDate',
      headerName: 'TNX Date',
      renderCell: ({ row }) => {
        return dateFormatter(row?.transDate) ?? 'N/A';
      }
    },
    {
      field: 'transactionNo',
      headerName: 'TNX Number '
    },
    {
      headerName: 'Debit Amount',
      field: 'total',
      renderCell: ({ row }) => {
        return row?.total ?? 'N/A';
      }
    },
    {
      headerName: 'Credit Amount',
      field: 'total',
      renderCell: ({ row }) => {
        return row?.total ?? 'N/A';
      }
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => {
              setTransactionId(row?.id);
              setStatus(row?.postingStatus ? 'pv' : 'uv');
              handleShow();
            }}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-eye"></i>
          </button>
        </div>
      )
    }
  ];
  return (
    <>
      <div className="table-container">
        <AccCustomTable
          columns={columns}
          data={data?.data}
          tableLoading={dataLoading}
        />

        <AccTablePagination
          totalPages={data?.totalPages}
          totalRecords={data?.totalRecords}
        />
      </div>
      {!!transactionId && (
        <TransactionReportModal
          show={show}
          handleClose={handleClose}
          id={transactionId}
          status={status}
        />
      )}
    </>
  );
};

export default TransactionReportsTable;
