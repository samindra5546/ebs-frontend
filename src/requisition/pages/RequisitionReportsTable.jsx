import React, { useState, useMemo } from 'react';
import RequisitionReportModal from './RequisitionReportModal';
import { FaEye } from 'react-icons/fa';
import { formatDateWithTime12H } from '../../utilities/dateFormatter';
// import CommonTable from '../../accounting/components/common/CommonTable';
import st from './common.module.css';
import amountFormatter from '../../accounting/utils/other-text';
import SortingCommonTable from '../../accounting/components/common/SortingCommonTable';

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

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'slNo',
        cell: ({ row }) => row.index + 1,
        enableSorting: false
      },
      {
        header: 'Requisition Date',
        accessorKey: 'requisitionDate',
        cell: ({ getValue }) => <>{formatDateWithTime12H(getValue())}</>
      },
      {
        header: 'Requisition Code',
        accessorKey: 'requisitionCode',
        enableSorting: false
      },
      {
        header: 'Subject',
        accessorKey: 'subject',
        cell: ({ getValue }) => {
          const value = getValue();
          return value?.length > 50 ? (
            <div className={`${st['change-opacity']}`}>
              {value?.substring(0, 45) + '...'}
              <div className={`${st['subject-tooltip']}`}>
                <span>{value}</span>
              </div>
            </div>
          ) : (
            value
          );
        }
      },
      { header: 'Department', accessorKey: 'department' },
      {
        header: 'In Amount',
        accessorKey: 'requisitionDetails',
        cell: ({ getValue }) => amountFormatter(getValue()[0]?.amount || ''),
        enableSorting: false
      },
      { header: 'Priority', accessorKey: 'priorityName' },
      {
        header: 'Status',
        accessorKey: 'statusName',
        cell: ({ getValue }) => {
          const statusName = getValue();
          return (
            <div className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1">
              {statusName ?? 'N/A'}
            </div>
          );
        },
        enableSorting: false
      }
    ],
    []
  );

  const tableData = useMemo(() => data?.data, [data]);

  // console.log(tableData)

  const tableHeadings = [
    {
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => formatDateWithTime12H(value)
    },
    { label: 'Requisition Code', className: '', key: 'requisitionCode' },
    {
      label: 'Subject',
      className: '',
      key: 'subject',
      render: (value) =>
        value?.length > 50 ? (
          <div className={`${st['change-opacity']}`}>
            {value?.substring(0, 45) + '. . .'}
            <div className={`${st['subject-tooltip']}`}>
              <span>{value}</span>
            </div>
          </div>
        ) : (
          value
        )
    },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'In Amount',
      className: '',
      key: 'requisitionDetails',
      render: (value) => amountFormatter(value[0]?.amount || '')
    },
    { label: 'Priority', className: '', key: 'priorityName' },
    {
      label: 'Status',
      className: '',
      key: 'statusName',
      render: (_, item) => {
        return (
          <div className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1">
            {item?.statusName ?? 'N/A'}
          </div>
        );
      }
    }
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
      {/* <div className="table-container mb-3">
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
      </div> */}

      <div className="table-container">
        <SortingCommonTable
          columns={columns}
          data={tableData}
          actionIcons={tableactionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          totalPages={data?.totalPages}
          isLoading={dataLoading}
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

