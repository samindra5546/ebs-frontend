// --- third-party packages ---
import React, { Fragment, useRef, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake';
import { Modal, Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @requisition module ---
import getDefinition from '@requisition/helpers/pdfDocumentDefinition';

// --- other modules ---
import { dateFormatter } from '@/utilities/dateFormatter';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

pdfMake.vfs = vfs_fonts;
// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const RequisitionReportModal = ({ show, handleClose, item, status }) => {
  const reportRef = useRef();
  const downloadPdf = () => {
    pdfMake
      .createPdf(getDefinition(item ?? {}), undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName('Requisition Summary Report')}.pdf`);
  };

  const printPdf = () => {
    pdfMake
      .createPdf(getDefinition(item ?? {}), undefined, undefined, vfs_fonts)
      .print();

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
      <Fragment>
        <div className="d-flex justify-content-end my-3 gap-2 mx-4">
          <CommonTooltip text={'Print'}>
            <button
              type="button"
              onClick={printPdf}
              className={`btn btn-success shadow sharp me-1`}>
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'PDF'}>
            <button
              type="button"
              onClick={downloadPdf}
              className={`btn btn-success shadow sharp me-1`}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>
        </div>

        <Modal.Body className="pt-0" ref={reportRef}>
          {/* pdf */}
          {/* Modal Top  */}
          {/* `responsive` is the PROP, not a className: react-bootstrap wraps
              the table in a <div class="table-responsive">, which is what makes
              the horizontal scroll container. As a className it landed on the
              <table> itself and did nothing of the sort. */}
          <Table responsive className="table-bordered">
            {/* These are data rows, so <tbody>. They previously sat in a
                second <thead> (after an empty `thead-white` one), which is two
                invalid things at once: a table may have only one <thead>, and
                <td> cells do not belong in it. */}
            <tbody>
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
                  <span className="fw-bolder">Payment Status :</span>{' '}
                  {item?.paymentStatusName || '-'}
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
                  <span className="fw-bolder">Approver :</span>{' '}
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
                  <span className="fw-bolder">Grand Total :</span>{' '}
                  {amountFormatter(item.totalAmount)}
                </td>
              </tr>
            </tbody>
          </Table>

          {item?.requisitionDetails?.length > 0 && (
            <Table responsive className="table-bordered">
              <thead>
                <tr>
                  <th colSpan={6}>
                    <h5 className="p-2">#Requisition Items</h5>
                  </th>
                </tr>
                {/* Second header row in the SAME <thead> - a table may only
                    have one, but that one may hold several <tr>. */}
                <tr className="bg-primary">
                  <th className="p-2" style={{ width: '5%' }}>
                    <span className="text-white fw-bolder">SL </span>{' '}
                  </th>
                  <th className="p-2">
                    <span className="text-white fw-bolder">
                      Item Description
                    </span>{' '}
                  </th>
                  <th className="p-2">
                    <span className="text-white fw-bolder">Quantity</span>{' '}
                  </th>
                  <th className="p-2">
                    <span className="text-white fw-bolder">Unit</span>{' '}
                  </th>
                  <th className="p-2">
                    <span className="text-white fw-bolder">
                      Unit Price
                    </span>{' '}
                  </th>
                  <th className="p-2">
                    <span className="text-white fw-bolder">
                      Total Price
                    </span>{' '}
                  </th>
                </tr>
              </thead>

              {/* <tbody> is required: React logs "In HTML, <tr> cannot be a
                  child of <table>" because the browser silently inserts one,
                  so the rendered DOM stops matching what React rendered. */}
              <tbody>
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
                      <span> {req?.unit ?? ''}</span>{' '}
                    </td>
                    <td className="p-2">
                      <span> {amountFormatter(req?.unitPrice) ?? ''}</span>{' '}
                    </td>
                    <td className="p-2">
                      <span>
                        {amountFormatter(
                          Number(req?.quantity) * Number(req?.unitPrice)
                        ) ?? ''}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
      </Fragment>
    </Modal>
  );
};

export default RequisitionReportModal;

