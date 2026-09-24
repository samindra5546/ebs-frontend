import React, { useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @accounting module ---
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import InvoiceCommonDetails from '../../components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '../../components/pdf/transactionPDFMaker';
import useGET from '../../hooks/use-get.hook';
import { formatNameWithCode, getSCEIndicator } from '../../utils/constants';
import { parseAmountToNumber } from '../../utils/other-text';

// --- local ---
import { STATIC_INBOX_LOG_TRANSACTION } from './inboxLogStaticTransaction';

/**
 * Same "Transaction Details" design as `pages/reports/Details/General.jsx`,
 * sourced from `API.GetTransactionsByEventId` (not live yet). Until it is,
 * this renders `STATIC_INBOX_LOG_TRANSACTION` - the moment the endpoint
 * starts returning real rows, those are used instead automatically.
 */
const InboxLogTransactionDetails = ({ show, handleClose, eventId }) => {
  const reportRef = useRef();

  const { data, isSuccess } = useGET(
    `${API.GetTransactionsByEventId}?eventId=${eventId}`,
    null,
    show && !!eventId
  );

  const apiTransactions =
    isSuccess && Array.isArray(data?.data) ? data.data : null;
  const transaction =
    apiTransactions?.[0] ?? STATIC_INBOX_LOG_TRANSACTION[0];

  const enrichedTransactionTableData = (
    transaction?.transactionDetails ?? []
  ).map((item) => ({
    ...item,
    serialNo: item?.serialNo,
    chartOfAccountNo: item?.accountNo,
    chartofAccountName: item?.accName,
    partyName: item?.scbName
      ? formatNameWithCode(item?.scbName, item?.scbCode)
      : ''
  }));

  const totalDrCrAmount = enrichedTransactionTableData.reduce((sum, item) => {
    const amount = parseAmountToNumber(item?.drCrAmount);
    return amount > 0 ? sum + amount : sum;
  }, 0);

  const voucherInfo = {
    transNo: transaction?.transactionNo,
    transDate: transaction?.transDate,
    postingStatus: Boolean(transaction?.isAutoPosted) && !transaction?.isReversed,
    totalDrCrAmount
  };

  const voucherDetails = enrichedTransactionTableData.map((details) => {
    const amount = parseAmountToNumber(details?.drCrAmount);
    return {
      ...details,
      indicator: getSCEIndicator(details),
      accNo: details?.chartOfAccountNo,
      accName: details?.chartofAccountName,
      drAmount: amount > 0 ? amount : 0,
      crAmount: amount < 0 ? Math.abs(amount) : 0
    };
  });

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails,
    voucherInfo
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
        <Modal.Title>Transaction Details</Modal.Title>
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
          genParticularValue={transaction?.genParticular}
          cModuleWiseTransactionDetails={enrichedTransactionTableData}
          voucherInfo={voucherInfo}
        />
      </Modal.Body>
    </Modal>
  );
};

export default InboxLogTransactionDetails;
