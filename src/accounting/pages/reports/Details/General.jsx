// --- third-party packages ---
import React, { Fragment, useMemo, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import { buildDimensionNamesOrdered } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';
import LogTimeline from '@accounting/components/invoice/LogTimeline';
import { groupAttachmentsByRow } from '@accounting/components/invoice/normalizeAttachment';
import PreviewInvoiceAttachments from '@accounting/components/invoice/PreviewInvoiceAttachments';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import { toReportPayloadCurrency } from '@accounting/hooks/useDynamicCurrencyOptions';
import useGET from '@accounting/hooks/use-get.hook';
import { getSCEIndicator } from '@accounting/utils/constants';
import { orderTransactionDataWithSorting } from '@accounting/utils/orderTransactionData';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

const General = ({ show, handleClose, id, currencyCode }) => {
  const reportRef = useRef();

  const activeBranch = getActiveBranch();

  // The branch's own currency means "as booked" - the backend converts nothing
  // and expects no currencyCode at all, so the param is OMITTED rather than sent.
  // Any other currency is a real conversion target and travels as its code. Same
  // rule the report filters apply (see toReportPayloadCurrency), applied here
  // too so it holds however the caller passed the value.
  const payloadCurrency = toReportPayloadCurrency(
    currencyCode,
    activeBranch?.currencyCode
  );

  // console.log(payloadCurrency)

  const { data: { data: transactionReportDetailsData = {} } = {}, isLoading } =
    useGET(
      `${API.GetModuleWiseTransactionById}/${id}`,
      payloadCurrency ? { currencyCode: payloadCurrency } : null,
      !!id
    );

  const { dimensionFields } = useCompanyDimensions();

  let { documentNumber, moduleWiseTransactionDetails } =
    transactionReportDetailsData ?? {};

  // dimensionItem sometimes arrives as {}, null, or '' — hasDimensionItem
  // guards against all of those so dimensionNamesOrdered only computes for
  // rows that actually have dimension data, and stays reactive to
  // dimensionFields' own async load.
  const hasDimensionItem = (dimensionItem) => {
    if (!dimensionItem) return false;
    if (typeof dimensionItem === 'string') {
      const trimmed = dimensionItem.trim();
      return trimmed.length > 0 && trimmed !== '{}';
    }
    if (typeof dimensionItem === 'object')
      return Object.keys(dimensionItem).length > 0;
    return true;
  };

  const withDimensionNames = (items = []) =>
    items.map((item) => ({
      ...item,
      dimensionNamesOrdered: hasDimensionItem(item?.dimensionItem)
        ? buildDimensionNamesOrdered(item?.dimensionItem, dimensionFields)
        : []
    }));

  const voucherInfo = {
    ...transactionReportDetailsData,
    transNo: transactionReportDetailsData?.documentNumber,
    totalDrCrAmount: transactionReportDetailsData?.total,
    entryUser: transactionReportDetailsData?.entryBy,
    postingUser: transactionReportDetailsData?.postingBy,
    postingDate: transactionReportDetailsData?.postedDate,
    genParticularValue: transactionReportDetailsData?.genParticular
  };

  const sortedTransactionTableData = orderTransactionDataWithSorting(
    moduleWiseTransactionDetails
  );

  const enrichedTransactionTableData = useMemo(
    () => withDimensionNames(sortedTransactionTableData),
    [sortedTransactionTableData, dimensionFields]
  );

  const voucherDetails = enrichedTransactionTableData?.map((details) => {
    return {
      ...details,
      indicator: getSCEIndicator(details),
      accNo: details?.chartOfAccountNo,
      accName: details?.chartofAccountName,
      drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
      crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
    };
  });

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
        <Modal.Title>Voucher Details</Modal.Title>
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
          <div className="d-flex justify-content-end my-3 mx-4 gap-2">
            <CommonTooltip text={'Print'}>
              <button
                type="button"
                onClick={() => printPDFprint(docDef)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={() => printPDF(docDef, 'Transaction Details')}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <Modal.Body className="pt-0" ref={reportRef}>
            <InvoiceCommonDetails
              isReport={true}
              showBaseCurrency
              genParticularValue={transactionReportDetailsData?.genParticular}
              cModuleWiseTransactionDetails={enrichedTransactionTableData}
              voucherInfo={voucherInfo}
            />

            {/* Two distinct sources since attachments went row-wise:
                `voucherAttachments` now carries ONLY requisition-sourced files,
                while regular voucher attachments live on each transaction row. */}
            {/* <PreviewInvoiceAttachments
              hideDeleteBtn={true}
              title="Requisition Attachments"
              files={transactionReportDetailsData?.voucherAttachments}
            /> */}

            <PreviewInvoiceAttachments
              hideDeleteBtn={true}
              title="Voucher Attachments"
              groups={groupAttachmentsByRow(
                transactionReportDetailsData?.moduleWiseTransactionDetails
              )}
            />

            <LogTimeline
              direction="vertical"
              url={
                documentNumber
                  ? `${API.GetTransactionLog}?PageNumber=1&PageSize=200&transNo=${documentNumber}`
                  : null
              }
            />
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default General;
