// --- third-party packages ---
import React, { useMemo } from 'react';
import { Spinner } from 'react-bootstrap';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonModal from '@accounting/components/common/CommonModal';
import ViewPostedUnPostedInvoiceDetails from '@accounting/components/invoice/ViewPostedUnPostedInvoiceDetails';
import useGET from '@accounting/hooks/use-get.hook';
import { getSCEIndicator } from '@accounting/utils/constants';

const nameWithCode = (name, code) => {
  if (name && code) return `${name} (${code})`;
  return name || code || '';
};

const partyOf = (line) =>
  nameWithCode(line?.supplierName, line?.supplierCode) ||
  nameWithCode(line?.customerName, line?.customerCode) ||
  nameWithCode(line?.bankAccountName, line?.bankAccountCode) ||
  nameWithCode(line?.employeeName, line?.employeeCode) ||
  nameWithCode(line?.feederName, line?.feederCode);

const toPreviewRow = (line) => {
  const amount = Number(line?.drCrAmount) || 0;
  return {
    id: line?.id,
    serialNo: line?.serialNo,
    chartOfAccountNo: line?.reconGlId ? line?.reconGlNo : line?.accountNo,
    chartofAccountName: line?.reconGlId ? line?.reconGlName : line?.accName,
    partyName: partyOf(line),
    drCrAmount: amount,
    isDebitAmount: amount > 0,
    accountParticular: line?.accParticular ?? '',
    reference: ''
  };
};

const toPdfRow = (row) => ({
  accNo: row.chartOfAccountNo,
  chartofAccountName: row.chartofAccountName,
  indicator: getSCEIndicator(row),
  accountParticular: row.accountParticular,
  drAmount: row.drCrAmount > 0 ? row.drCrAmount : 0,
  crAmount: row.drCrAmount < 0 ? Math.abs(row.drCrAmount) : 0
});

const TemplateLinesModal = ({ show, template, onClose }) => {
  const { data, isLoading, isError, error } = useGET(
    `${API.GetAccountingTemplate}/${template?.id}`,
    null,
    show && !!template?.id,
    true
  );

  const detail = data?.data;

  const rows = useMemo(
    () => (detail?.accountingTemplateDetails ?? []).map(toPreviewRow),
    [detail?.accountingTemplateDetails]
  );

  const voucherDetails = useMemo(() => rows.map(toPdfRow), [rows]);

  const voucherInfo = useMemo(
    () => ({
      transNo: detail?.templateName ?? template?.templateName ?? '',
      transDate: '',
      voucherCategoryName: template?.voucherCategoryName ?? '',
      postingStatus: false,
      totalDrCrAmount: rows.reduce(
        (sum, row) => (row.drCrAmount > 0 ? sum + row.drCrAmount : sum),
        0
      ),
      currencyInformationCode: template?.currencyCode ?? '',
      genParticular: detail?.genParticular ?? '',
      entryUser: '',
      entryDate: '',
      postingUser: '',
      postingDate: ''
    }),
    [detail, template, rows]
  );

  const isReady = !isError && !isLoading && !!detail;

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      className="modal-width-2xl"
      bodyClassName="p-0"
      showCloseButton
      closeOnEscape
      title="Voucher Template Details">
      {isError ? (
        <p className="text-danger text-center py-4 mb-0">
          {error?.message || 'Could not load the template.'}
        </p>
      ) : !isReady ? (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" size="sm" />
        </div>
      ) : (
        <ViewPostedUnPostedInvoiceDetails
          voucherInfo={voucherInfo}
          voucherDetails={voucherDetails}
          cModuleWiseTransactionDetails={rows}
          closebtn={onClose}
        />
      )}
    </CommonModal>
  );
};

export default TemplateLinesModal;
