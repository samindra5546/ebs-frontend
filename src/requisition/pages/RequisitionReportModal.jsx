import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';

import * as pdfMake from 'pdfmake/build/pdfmake';
import { dateFormatter } from '../../utilities/dateFormatter';
import AccTableEmptyMessage from '../../accounting/components/common/AccTableComponents/AccTableEmptyMessage';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { vfs_fonts } from '../helpers/vfs_fonts';
import getDefinition from '../helpers/pdfDocumentDefinition';

// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function transactionDetailsPDF({
  transactionNo,
  branchCode,
  branchName,
  transDate,
  clearingDate,
  transactionDetails,
  genParticular,
  genAdditionalInfo,
  postingStatus,
  entryBy,
  postingBy,
  entryDate,
  postedDate,
  total
}) {
  const tableColumns = [
    { text: 'Account No', style: 'header' },
    { text: 'Account Name', style: 'header' },
    { text: 'Dr. Amount (Tk)', style: 'header' },
    { text: 'Cr. Amount (Tk)', style: 'header' },
    { text: 'Particulars', style: 'header' }
  ];

  const transformedData = transactionDetails?.map((item) => ({
    accNo: { text: item?.accountNo, style: 'tableData' },
    accName: { text: item?.chartofAccountAccName, style: 'tableData' },
    drAmount: {
      text: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
      style: 'number'
    },
    crAmount: {
      text: item?.drCrAmount < 0 ? -item?.drCrAmount : 0,
      style: 'number'
    },
    accountParticular: item?.accountParticular
  }));

  const tableBody = transformedData.map((obj) => Object.values(obj));

  const documentDefinition = {
    pageSize: 'A4',
    defaultStyle: {
      fontSize: 10,
      font: 'poppins'
    },
    styles: {
      title: {
        fontSize: 14,
        bold: true,
        alignment: 'center',
        margin: [2, 8]
      },
      tableData: {
        bold: false
      },
      header: {
        fontSize: 11,
        bold: true,
        alignment: 'center'
      },
      number: {
        alignment: 'right'
      }
    },
    content: [
      {
        margin: [0, 20],
        table: {
          widths: ['47%', '53%'],
          body: [
            [{ text: 'Transaction Summary', style: 'title', colSpan: 2 }, {}],
            [`Branch Code: ${branchCode}`, `Branch Name: ${branchName}`],
            [
              `Transaction No: ${transactionNo}`,
              `Txn Date: ${dateFormatter(transDate)} | Value Date: ${dateFormatter(clearingDate)}`
            ]
          ]
        }
      },
      {
        table: {
          widths: ['*', '*', '*', '*', '*'],
          headerRows: 1,
          body: [
            tableColumns,
            ...tableBody,
            [
              { text: 'Total Amount: ', style: 'number', colSpan: 2 },
              {},
              { text: total ?? '', style: 'number' },
              { text: total ?? '', style: 'number' },
              ''
            ]
          ]
        }
      },
      {
        margin: [0, 20, 0, 0],
        table: {
          widths: ['*', '*', '*'],
          body: [
            [
              {
                text: `General Particulars: ${genParticular ?? 'N/A'}`,
                colSpan: 3
              },
              {},
              {}
            ],
            [
              `Posting Status: ${postingStatus ? 'Posted' : 'Unposted'}`,
              `Entry User: ${entryBy}`,
              `Posting User: ${postingBy ?? 'N/A'}`
            ],
            [
              '',
              `Entry Date : ${dateFormatter(entryDate)}`,
              `Posting Date : ${dateFormatter(postedDate)}`
            ]
          ]
        }
      }
    ]
  };

  // pdfMake.createPdf(documentDefinition).download('Transaction Report');
  pdfMake
    .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
    .download(`Transaction Report`);
}

const RequisitionReportModal = ({ show, handleClose, item, status }) => {
  const reportRef = useRef();
  const [isLoading, setIsLoading] = useState(false);
  const downloadPdf = () => {
    pdfMake
      .createPdf(getDefinition(item ?? {}), undefined, undefined, vfs_fonts)
      .download(`Requisition Summary Report_${Date.now()}.pdf`);

    // console.log();
  };
  //.........getting Transaction report details data.........//
  // const { data: { data: transactionReportDetailsData = [] } = {}, isLoading } =
  //   useQuery(
  //     [
  //       `/api/Report/Transaction?TransactionId=${id}&PostingStatus=${status}`,
  //       id
  //     ],
  //     {
  //       cacheTime: 0,
  //       enabled: !!id
  //     }
  //   );
  // const {
  //   requistionCode,
  //   priorityName,
  //   subject,
  //   transDate,
  //   clearingDate,
  //   transactionDetails,
  //   genParticular,
  //   genAdditionalInfo,
  //   postingStatus,
  //   entryBy,
  //   postingBy,
  //   entryDate,
  //   postedDate,
  //   total
  // } = data ?? {};

  // console.log(transactionDetails?.map((obj) => Object.values(obj)));
  // console.log('d: ', transactionDetails);
  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="xl"
      backdrop="static"
      keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Requisition Summary</Modal.Title>
      </Modal.Header>
      {isLoading ? (
        <Modal.Body>
          <div className="d-flex justify-content-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </Modal.Body>
      ) : (
        <Fragment>
          <div className="d-flex justify-content-end my-3 mx-4">
            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={downloadPdf}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <Modal.Body className="pt-0" ref={reportRef}>
            {/* pdf */}
            {/* Modal Top  */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Requisition Code :</span>{' '}
                    {item?.requisitionCode ?? ''}
                  </td>
                  <td className="p-2">
                    <span className="fw-bolder">Priority :</span>{' '}
                    {item.priorityName ?? ''}
                  </td>
                  <td className="p-2">
                    <span className="fw-bolder">Status :</span>{' '}
                    {item.statusName ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={3}>
                    <span className="fw-bolder">Subject :</span>{' '}
                    {item.subject ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    <span className="fw-bolder">Raised By :</span>{' '}
                    {item.requestedUser ?? ''}
                  </td>
                  <td className="p-2">
                    <span className="fw-bolder">Requisition Date :</span>{' '}
                    {'' + dateFormatter(item.requisitionDate)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    <span className="fw-bolder">Approved By :</span>{' '}
                    {item.requisitionApproverRemarks?.length > 0
                      ? item.requisitionApproverRemarks
                          .map(
                            (approver) =>
                              `${approver.approverName} <${approver.approverMail}>`
                          )
                          .join(', ')
                      : ''}
                  </td>
                  <td className="p-2">
                    <span className="fw-bolder">Approval Date :</span>{' '}
                    {'' + dateFormatter(item.approvedDate)
                      ? dateFormatter(item.approvedDate)
                      : ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Requisition Type :</span>{' '}
                    {item.requisitionTypeName ?? ''}
                  </td>
                  <td className="p-2 ">
                    <span className="fw-bolder">Department :</span>{' '}
                    {item.department ?? ''}
                  </td>
                  <td className="p-2 ">
                    <span className="fw-bolder">Total Amount :</span>{' '}
                    {item.totalAmount}
                  </td>
                </tr>
              </thead>
            </Table>{' '}
            {item?.requisitionDetails?.length > 0 && (
              <Table className={`table-responsive table-bordered`}>
                <thead>
                  <h5 className="p-2">#Requistion Items</h5>

                  <tr className="bg-primary">
                    <td className="p-2">
                      <span className="text-white fw-bolder">SL </span>{' '}
                    </td>
                    <td className="p-2">
                      <span className="text-white fw-bolder">
                        Item Description
                      </span>{' '}
                    </td>
                    <td className="p-2">
                      <span className="text-white fw-bolder">Quantity</span>{' '}
                    </td>
                    <td className="p-2">
                      <span className="text-white fw-bolder">Unit Price</span>{' '}
                    </td>
                  </tr>
                </thead>

                {item?.requisitionDetails?.map((req, index) => (
                  <tr key={req.id}>
                    <td className="p-2">
                      <span>{index + 1}</span>{' '}
                    </td>
                    <td className="p-2">
                      <span> {req?.itemDescription ?? ''}</span>{' '}
                    </td>
                    <td className="p-2">
                      <span> {req?.quantity ?? ''}</span>{' '}
                    </td>
                    <td className="p-2">
                      <span> {req?.unitPrice ?? ''}</span>{' '}
                    </td>
                  </tr>
                ))}
              </Table>
            )}
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default RequisitionReportModal;

