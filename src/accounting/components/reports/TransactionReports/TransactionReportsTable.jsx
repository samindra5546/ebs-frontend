import React, { useState } from 'react';
import TransactionReportModal from './TransactionReportModal';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import { FaEye } from 'react-icons/fa';
import CommonTable from '../../common/CommonTable';

const TransactionReportsTable = ({
  data,
  dataLoading,
  page,
  size,
  setSize,
  setPage
}) => {
  const [transactionId, setTransactionId] = useState('');

  const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  // const columns = [
  //   {
  //     field: 'id',
  //     headerName: 'SL',
  //     headerClasses: 'w-5 text-center sticky-col-left',
  //     bodyClasses: 'text-center fw-bold sticky-col-left',
  //     renderCell: ({ index }) => (page - 1) * size + (index + 1)
  //   },
  //   {
  //     field: 'genParticular',
  //     headerName: 'Particulars',
  //     headerClasses: ' sticky-col-left',
  //     bodyClasses: ' sticky-col-left'
  //   },
  //   {
  //     headerName: 'Voucher Type',
  //     field: 'voucherCategoryName',
  //     renderCell: ({ row }) => {
  //       return row?.voucherCategoryName ?? 'N/A';
  //     }
  //   },
  //   {
  //     field: 'transDate',
  //     headerName: 'TNX Date',
  //     renderCell: ({ row }) => {
  //       return dateFormatter(row?.transDate) ?? 'N/A';
  //     }
  //   },
  //   {
  //     field: 'transactionNo',
  //     headerName: 'TNX Number '
  //   },
  //   {
  //     headerName: 'Debit Amount',
  //     field: 'total',
  //     renderCell: ({ row }) => {
  //       return row?.total ?? 'N/A';
  //     }
  //   },
  //   {
  //     headerName: 'Credit Amount',
  //     field: 'total',
  //     renderCell: ({ row }) => {
  //       return row?.total ?? 'N/A';
  //     }
  //   },

  //   {
  //     field: 'action',
  //     headerClasses: 'text-center sticky-col-right',
  //     bodyClasses: 'text-center sticky-col-right',
  //     renderCell: ({ row }) => (
  //       <div className="d-flex gap-1 justify-content-center">
  //         <button
  //           onClick={() => {
  //             setTransactionId(row?.id);
  //             setStatus(row?.postingStatus ? 'pv' : 'uv');
  //             handleShow();
  //           }}
  //           className="btn btn-primary shadow btn-xs sharp me-1">
  //           <i className="fas fa-eye"></i>
  //         </button>
  //       </div>
  //     )
  //   }
  // ];

  const tableHeadings = [
    {
      label: 'Particulars',
      className: '',
      key: 'genParticular'
    },
    { label: 'Voucher Type', className: '', key: 'voucherCategoryName' },
    {
      label: 'TXN Date',
      className: '',
      key: 'transDate',
      render: (value) => dateFormatter(value)
    },
    { label: 'TNX Number', className: '', key: 'transactionNo' },
    { label: 'Debit Amount', className: '', key: 'total' },
    { label: 'Credit Amount', className: '', key: 'total' }
  ];
  // actions
  const tableactionIcons = [
    {
      icon: <FaEye color="white" size={16} />, // Edit icon
      handler: (item) => {
        setTransactionId(item?.id);
        setStatus(item?.postingStatus ? 'pv' : 'uv');
        handleShow();
      },
      bgColor: 'btn-primary',
      tooltip: 'View'
    }
  ];
  return (
    <>
      <div className="table-container">
        <CommonTable
          headings={tableHeadings}
          data={data}
          isLoading={dataLoading}
          actionIcons={tableactionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
        />
        {/* <AccCustomTable
          columns={columns}
          data={data?.data}
          tableLoading={dataLoading}
        />

        <AccTablePagination
          totalPages={data?.totalPages}
          totalRecords={data?.totalRecords}
        /> */}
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
