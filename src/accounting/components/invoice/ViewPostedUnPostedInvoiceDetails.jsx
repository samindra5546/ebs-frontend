import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

import { Fragment } from 'react';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import CommonTooltip from '../common/CommonTooltip';
import transactionPDFMaker from '../pdf/transactionPDFMaker';
import InvoiceCommonDetails from './InvoiceCommonDetails';
import PreviewInvoiceAttachments from './PreviewInvoiceAttachments';
import { checkForConfirmation } from '../../utils/other-text';
import LogTimeline from './LogTimeline';

export default function ViewPostedUnPostedInvoiceDetails({
  closebtn = () => {},
  voucherInfo,
  voucherDetails,
  cModuleWiseTransactionDetails = [],
  refetch,
  tabKey,
  attachmentFiles,
  disabledNarration = true,
  showPostBtn = false,
  setPostedEditModal = () => {},
  showActivityLog = false
}) {
  const {
    totalDrCrAmount,
    transNo,
    transDate,
    genParticular,
    entryUser,
    entryDate,
    postingUser,
    postingDate,
    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    voucherCategory,
    postingStatus
    // clearingDate
  } = voucherInfo || {};

  // add transaction success function
  const onSuccess = (message) => {
    notifySuccess(message);
    setPostedEditModal(false);
    reset();
    refetch();
    closebtn();
  };
  const { mutate } = usePost(API.PostTransaction, onSuccess);
  // const { mutate: reviewMutate } = usePost(API.AddVoucherReview, onSuccess);
  const { mutate: updatePostedVoucher } = usePost(
    API.UpdatePostedTransaction,
    onSuccess
  );

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: { genParticular: genParticular },
    values: {
      genParticular: genParticular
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
    totalDrCrAmount,
    transNo,
    transDate,
    genParticular,
    entryUser,
    entryDate,
    postingBy: postingUser,
    postingDate,
    postingStatus,
    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    voucherCategory
  });

  return (
    <Fragment>
      <div className="d-flex justify-content-end gap-2">
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className={`btn btn-primary shadow sharp`}>
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, 'Transaction Details')}
            className={`btn btn-primary shadow sharp`}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className="mt-4">
        <InvoiceCommonDetails
          transNo={transNo}
          transDate={transDate}
          // prePostingTransactionId={prePostingTrnsactionId}
          // transactionMasterId={transactionMasterId}
          postingStatus={postingStatus}
          cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
          totalDrCrAmount={totalDrCrAmount}
          entryUser={entryUser}
          entryDate={entryDate}
          postingUser={postingUser}
          postingDate={postingDate}
          register={register}
          disabledNarration={disabledNarration}
          voucherCategoryName={voucherCategory}
        />

        <PreviewInvoiceAttachments
          hideDeleteBtn={true}
          files={attachmentFiles}
        />

        <div className="text-center mt-2">
          {tabKey !== 'postedTab' && showPostBtn && (
            <form onSubmit={handleSubmit(_handlePostTransaction)}>
              <Button type="submit" variant="primary" className="mt-2">
                Post
              </Button>
            </form>
          )}
        </div>

        <div className="text-center mt-2">
          {tabKey === 'postedTab' && !disabledNarration && (
            <form onSubmit={handleSubmit(onSubmit)}>
              <Button type="submit" variant="primary" className="mt-2">
                Update
              </Button>
            </form>
          )}
        </div>

        {showActivityLog && (
          <LogTimeline
            direction="horizontal"
            url={
              transNo
                ? `${API.GetTransactionLog}?PageNumber=1&PageSize=200&transNo=${transNo}`
                : null
            }
          />
        )}
      </div>
    </Fragment>
  );
}

