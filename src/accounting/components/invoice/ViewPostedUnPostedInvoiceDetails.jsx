// --- third-party packages ---
import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { toast } from 'react-toastify';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import usePost from '@accounting/hooks/use-post.hook';
import { ActionTypeNames } from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import { REQUISITION_BASE_URL } from '@/constants/ServerEndpoints';
import requisitionAPI from '@requisition/helpers/requisitionAPI';

// --- local ---
import InvoiceCommonDetails from './InvoiceCommonDetails';
import LogTimeline from './LogTimeline';
import { groupAttachmentsByRow } from './normalizeAttachment';
import PreviewInvoiceAttachments from './PreviewInvoiceAttachments';
import panelStyles from './VoucherDetailsPanels.module.css';

export default function ViewPostedUnPostedInvoiceDetails({
  closebtn = () => {},
  voucherInfo = {},
  voucherDetails,
  cModuleWiseTransactionDetails = [],
  refetch,
  tabKey,
  attachmentFiles,
  disabledNarration = true,
  showPostBtn = false,
  setPostedEditModal = () => {},
  showActivityLog = false,
  isChecker = false,
  onApprove,
  onReject,
  // Forwarded to InvoiceCommonDetails + transactionPDFMaker - see there.
  showBaseCurrency = false
}) {
  const { Pending, Approved } = ActionTypeNames;
  const voucherStatus = voucherInfo?.status;
  const transNo = voucherInfo?.documentNumber;
  const requisitionNo = voucherInfo?.requisitionNo;

  const requisitionAttachments = useMemo(
    () => (attachmentFiles ?? []).filter((file) => !file?.transactionNo),
    [attachmentFiles]
  );

  // add transaction success function
  const onSuccess = (message) => {
    notifySuccess(message);
    setPostedEditModal(false);
    reset();
    refetch();
    closebtn();
  };

  const { mutate } = usePost(API.PostTransaction, onSuccess);

  const { mutate: updatePostedVoucher } = usePost(
    API.UpdatePostedTransaction,
    onSuccess
  );

  const { handleSubmit, register, reset } = useForm({
    defaultValues: { genParticular: voucherInfo?.genParticular },
    values: {
      genParticular: voucherInfo?.genParticular
    }
  });

  const _handlePostTransaction = async () => {
    if (!transNo) {
      toast.error('Must select a transaction');
      return;
    }

    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to post this Voucher?',
      isWarning: true
    });

    if (confirmation) mutate([{ transNo: transNo?.trim()?.toString() }]);
  };

  const onSubmit = (data) => {
    const payload = {
      ...data,
      id: voucherInfo?.postedVoucherId
    };

    // console.log(payload);
    updatePostedVoucher(payload);
  };

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails,
    voucherInfo,
    showBaseCurrency
  });

  return (
    <div className="p-3 view-voucher-details">
      <div className="d-flex justify-content-end gap-2">
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className={`btn btn-success shadow sharp`}>
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, 'Transaction Details')}
            className={`btn btn-success shadow sharp`}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className="mt-4">
        <InvoiceCommonDetails
          cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
          register={register}
          disabledNarration={disabledNarration}
          voucherInfo={voucherInfo}
          showBaseCurrency={showBaseCurrency}

          // prePostingTransactionId={prePostingTrnsactionId}
          // transactionMasterId={transactionMasterId}
        />

        <div className={panelStyles.panels}>
          <PreviewInvoiceAttachments
            hideDeleteBtn={true}
            title="Voucher Attachments"
            groups={groupAttachmentsByRow(cModuleWiseTransactionDetails)}
          />

          <PreviewInvoiceAttachments
            hideDeleteBtn
            title={
              requisitionNo
                ? `Requisition Attachments - ${requisitionNo}`
                : 'Requisition Attachments'
            }
            files={requisitionAttachments}
            fileBaseUrl={REQUISITION_BASE_URL}
            axiosInstance={requisitionAPI}
          />

          {showActivityLog && (
            <LogTimeline
              direction="vertical"
              url={
                transNo
                  ? `${API.GetTransactionLog}?PageNumber=1&PageSize=200&transNo=${transNo}`
                  : null
              }
            />
          )}
        </div>

        <div className="d-flex justify-content-center gap-2 mt-2">
          {/* Maker: Post only when Approved */}
          {tabKey !== 'postedTab' && showPostBtn && (
            <form onSubmit={handleSubmit(_handlePostTransaction)}>
              <Button type="submit" variant="primary">
                Post
              </Button>
            </form>
          )}

          {/* Checker: Approve / Reject based on current status */}
          {tabKey !== 'postedTab' && isChecker && (
            <>
              {voucherStatus === Pending && onApprove && (
                <Button variant="success" onClick={onApprove}>
                  Approve
                </Button>
              )}
              {(voucherStatus === Pending || voucherStatus === Approved) &&
                onReject && (
                  <Button variant="danger" onClick={onReject}>
                    Reject
                  </Button>
                )}
            </>
          )}
        </div>

        <div className="text-center">
          {tabKey === 'postedTab' && !disabledNarration && (
            <form onSubmit={handleSubmit(onSubmit)}>
              <Button type="submit" variant="primary" className="mt-2">
                Update
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
