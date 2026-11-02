// --- third-party packages ---
import React, { useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import useGET from '@accounting/hooks/use-get.hook';
import { getSCEIndicator } from '@accounting/utils/constants';

/**
 * Same "Transaction Details" design as `pages/reports/Details/General.jsx`,
 * sourced from `API.GetTransactionsByEventId`. That endpoint's response is
 * the same shape `General.jsx` already consumes (`GetModuleWiseTransactionById`),
 * so the mapping here mirrors it exactly.
 */
const InboxLogTransactionDetails = ({ show, handleClose, eventId }) => {
  const reportRef = useRef();

  const { data } = useGET(
    `${API.GetTransactionsByEventId}?eventId=${eventId}`,
    null,
    show && !!eventId
  );

  const transaction = data?.data;

  const voucherInfo = {
    ...transaction,
    transNo: transaction?.documentNumber,
    totalDrCrAmount: transaction?.total,
    entryUser: transaction?.entryBy,
    postingUser: transaction?.postingBy,
    postingDate: transaction?.postedDate
  };

  const voucherDetails = transaction?.moduleWiseTransactionDetails?.map(
    (details) => ({
      ...details,
      indicator: getSCEIndicator(details),
      accNo: details?.chartOfAccountNo,
      accName: details?.chartofAccountName,
      drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
      crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
    })
  );

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails,
    voucherInfo,
    showBaseCurrency: true
  });

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="xl"
      className="modal-width-2xl"
      backdrop="static"
      keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Log Details</Modal.Title>
      </Modal.Header>

      <div className="d-flex justify-content-end my-3 mx-4 gap-2">
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className="btn btn-success shadow sharp me-1">
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, 'Transaction Details')}
            className="btn btn-success shadow sharp me-1">
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <Modal.Body className="pt-0" ref={reportRef}>
        <InvoiceCommonDetails
          isReport={true}
          showBaseCurrency
          genParticularValue={transaction?.genParticular}
          cModuleWiseTransactionDetails={transaction?.moduleWiseTransactionDetails}
          voucherInfo={voucherInfo}
        />
      </Modal.Body>
    </Modal>
  );
};

export default InboxLogTransactionDetails;
