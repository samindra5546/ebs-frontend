// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { FaEye } from 'react-icons/fa';

// --- @requisition module ---
import {
  buildRequisitionColumns,
  requisitionHiddenColumns
} from '@requisition/components/common/requisitionListColumns';
import { convertToString } from '@requisition/helpers/pdfDocumentDefinition';
import { REQUISITION_MODE } from '@requisition/utils/requisitionMode';

// --- other modules ---
// import CommonTable from '@accounting/components/common/CommonTable';
import DataTable from '@accounting/components/common/DataTable/DataTable';

// --- local ---
import RequisitionReportModal from './RequisitionReportModal';

const RequisitionReportsTable = ({
  data,
  dataLoading,
  page,
  size,
  setSize,
  setPage,
  allApprovers,
  allNotifyTo,
  approversLoading,
  notifiersLoading,
  mode = REQUISITION_MODE.APPROVER
}) => {
  const [requisition, setRequisition] = useState('');

  const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  // DataTable with the dashboard's own columns (2026-11-08, was
  // SortingCommonTable with its own list). Changes from that list: "In Amount"
  // is the requisition total (it showed the FIRST line's amount only), Subject
  // uses DataTable's tooltip (the hand-made one was clipped), and the
  // dashboard's extra columns are here too, the optional ones unchecked.
  const columns = useMemo(
    () => buildRequisitionColumns({ page, size }),
    [page, size]
  );

  // const tableHeadings = [
  //   {
  //     label: 'Requisition Date',
  //     className: '',
  //     key: 'requisitionDate',
  //     render: (value) => formatDateWithTime12H(value)
  //   },
  //   { label: 'Requisition Code', className: '', key: 'requisitionCode' },
  //   {
  //     label: 'Subject',
  //     className: '',
  //     key: 'subject',
  //     render: (value) =>
  //       value?.length > 50 ? (
  //         <div className={`${st['change-opacity']}`}>
  //           {value?.substring(0, 45) + '. . .'}
  //           <div className={`${st['subject-tooltip']}`}>
  //             <span>{value}</span>
  //           </div>
  //         </div>
  //       ) : (
  //         value
  //       )
  //   },
  //   { label: 'Department', className: '', key: 'department' },
  //   {
  //     label: 'In Amount',
  //     className: '',
  //     key: 'requisitionDetails',
  //     render: (value) => amountFormatter(value[0]?.amount || '')
  //   },
  //   { label: 'Priority', className: '', key: 'priorityName' },
  //   {
  //     label: 'Status',
  //     className: '',
  //     key: 'statusName',
  //     render: (_, item) => {
  //       return (
  //         <div className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1">
  //           {item?.statusName ?? 'N/A'}
  //         </div>
  //       );
  //     }
  //   }
  // ];

  // actions
  // const tableActionIcons = [
  //   {
  //     icon: <FaEye color="white" size={16} />, // Edit icon
  //     handler: (item) => {
  //       const _selectedNotifyList = allNotifyTo?.filter((user) => {
  //         // if (selectedNotifyList?.includes(user?.email)) {
  //         //   return user;
  //         // }

  //         if (
  //           requisition?.requisitionNotifiers?.some(
  //             (ap) => ap?.notifierId === user?.id
  //           )
  //         ) {
  //           return user;
  //         }
  //       });

  //       const selectedApprovedByList = allApprovers?.filter((user) => {
  //         if (
  //           requisition?.requisitionApproverRemarks?.some(
  //             (ap) => ap?.approverId === user?.id
  //           )
  //         ) {
  //           return user;
  //         }
  //       });

  //       console.log(allNotifyTo);
  //       console.log(_selectedNotifyList);

  //       console.log(allApprovers);
  //       console.log(selectedApprovedByList);

  //       setRequisition({
  //         ...item,
  //         notifyTo: convertToString(_selectedNotifyList),
  //         approvedBy: convertToString(selectedApprovedByList)
  //       });

  //       console.log({
  //         ...item,
  //         notifyTo: convertToString(_selectedNotifyList),
  //         approvedBy: convertToString(selectedApprovedByList)
  //       });

  //       setStatus(item?.postingStatus ? 'pv' : 'uv');
  //       handleShow();
  //     },
  //     bgColor: 'btn-success',
  //     tooltip: 'View',

  //     disableHandler: () => {
  //       return !allNotifyTo || !allApprovers; // Disable until data is loaded
  //     }
  //   }
  // ];

  const tableActionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        const _selectedNotifyList = allNotifyTo?.filter((user) => {
          return item?.requisitionNotifiers?.some(
            (ap) => ap?.notifierId === user?.id
          );
        });

        const selectedApprovedByList = allApprovers?.filter((user) => {
          return item?.requisitionApproverRemarks?.some(
            (ap) => ap?.approverId === user?.id
          );
        });

        setRequisition({
          ...item,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        });

        setStatus(item?.postingStatus ? 'pv' : 'uv');
        handleShow();
      },
      bgColor: 'btn-primary',
      tooltip: 'View',
      // DataTable renders an action only when isShow allows it.
      isShow: () => true,
      disableHandler: () => {
        return (
          !allNotifyTo || !allApprovers || approversLoading || notifiersLoading
        );
      }
    }
  ];

  return (
    <>
      {/* <div className="table-container mb-3">
        <CommonTable
          headings={tableHeadings}
          data={data}
          isLoading={dataLoading}
          actionIcons={tableActionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
        />
      </div> */}

      <div className="table-container">
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          actionIcons={tableActionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          totalPages={data?.totalPages}
          totalRecords={data?.totalRecords}
          isLoading={dataLoading}
          defaultHiddenColumns={requisitionHiddenColumns(mode)}
          isHeaderSticky={true}
          testId="requisition-report-list"
        />
      </div>

      {!!requisition && (
        <RequisitionReportModal
          show={show}
          handleClose={handleClose}
          item={requisition}
          status={status}
        />
      )}
    </>
  );
};

export default RequisitionReportsTable;

