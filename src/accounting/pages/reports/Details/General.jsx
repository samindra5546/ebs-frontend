import React, { Fragment, useMemo, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import useCompanyDimensions from '../../../components/DynamicDimensions/useCompanyDimensions';
import { buildDimensionNamesOrdered } from '../../../components/GLmodule/Helpers365/initialConfiguration';
import InvoiceCommonDetails from '../../../components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '../../../components/pdf/transactionPDFMaker';
import useGET from '../../../hooks/use-get.hook';
import { accountNameNumberMapOnView } from '../../../utils/constants';
import { orderTransactionDataWithSorting } from '../../ota-integration/VoucherTypeParticularMapCreate';
import PreviewInvoiceAttachments from '../../../components/invoice/PreviewInvoiceAttachments';
import LogTimeline from '../../../components/invoice/LogTimeline';

const General = ({ show, handleClose, id }) => {
  const reportRef = useRef();

  const { data: { data: transactionReportDetailsData = {} } = {}, isLoading } =
    useGET(`${API.GetModuleWiseTransactionById}/${id}`, null, !!id);

  const { dimensionFields } = useCompanyDimensions();

  let { documentNumber, moduleWiseTransactionDetails } =
    transactionReportDetailsData ?? {};

  // metaData sometimes arrives as {}, null, or '' — hasMetaData guards against
  // all of those so dimensionNamesOrdered only computes for rows that actually
  // have dimension data, and stays reactive to dimensionFields' own async load.
  const hasMetaData = (metaData) => {
    if (!metaData) return false;
    if (typeof metaData === 'string') {
      const trimmed = metaData.trim();
      return trimmed.length > 0 && trimmed !== '{}';
    }
    if (typeof metaData === 'object') return Object.keys(metaData).length > 0;
    return true;
  };

  const withDimensionNames = (items = []) =>
    items.map((item) => ({
      ...item,
      dimensionNamesOrdered: hasMetaData(item?.metaData)
        ? buildDimensionNamesOrdered(item?.metaData, dimensionFields)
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

  const voucherDetails = enrichedTransactionTableData?.map((details) => ({
    ...details,
    indicator: `${
      details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName]
    } (${details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo]})`,
    accNo: details?.chartOfAccountNo,
    // details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo],
    accName: details?.chartofAccountName,
    // details[
    //   accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName
    // ],
    drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
    crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
  }));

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
              genParticularValue={transactionReportDetailsData?.genParticular}
              cModuleWiseTransactionDetails={enrichedTransactionTableData}
              voucherInfo={voucherInfo}
            />

            {transactionReportDetailsData?.voucherAttachments?.length > 0 && (
              <PreviewInvoiceAttachments
                hideDeleteBtn={true}
                files={transactionReportDetailsData?.voucherAttachments}
              />
            )}

            <LogTimeline
              direction="horizontal"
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

