import React, { useState } from 'react';
import RequisitionReportModal from './RequisitionReportModal';
import { FaEye } from 'react-icons/fa';
import { dateFormatter } from '../../utilities/dateFormatter';
import CommonTable from '../../accounting/components/common/CommonTable';

const RequisitionReportsTable = ({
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
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => dateFormatter(value)
    },
    { label: 'Requistion Code', className: '', key: 'requisitionCode' },
    {
      label: 'Subject',
      className: '',
      key: 'subject'
    },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'In Amount',
      className: '',
      key: 'requisitionDetails',
      render: (value) => value[0]?.amount
    },
    { label: 'Priority', className: '', key: 'priorityName' },
    { label: 'Status', className: '', key: 'statusName' }
  ];
  // actions
  const tableactionIcons = [
    {
      icon: <FaEye color="white" size={16} />, // Edit icon
      handler: (item) => {
        setTransactionId(item);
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
      </div>
      {!!transactionId && (
        <RequisitionReportModal
          show={show}
          handleClose={handleClose}
          item={transactionId}
          status={status}
        />
      )}
    </>
  );
};

export default RequisitionReportsTable;

