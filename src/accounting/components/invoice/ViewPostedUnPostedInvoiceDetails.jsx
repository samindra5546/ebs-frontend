import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

import { Fragment } from 'react';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { saveConfirmation } from '../../../flight/helpers/swalConfirmations';
import { dateFormatterUTC } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import { postingKeyTypesMap } from '../../utils/constants';
import toWords from '../../utils/numberToWordsBD';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import CommonTooltip from '../common/CommonTooltip';
import TableNoDataFound from '../common/TableNoDataFound';
import transactionPDFMaker from '../pdf/transactionPDFMaker';
import PreviewInvoiceAttachments from './PreviewInvoiceAttachments';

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
  setPostedEditModal = () => {}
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
    prePostingTransactionId,
    transactionMasterId,
    voucherCategory
    // clearingDate
  } = voucherInfo || {};

  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  function getAccountNameNumberByPostingKey({
    currentPostingKeyType,
    transaction,
    type = 'number'
  }) {
    const isNumberType = type === 'number' ? true : false;

    const {
      bankAccountNo,
      bankAccountName,
      customerCode,
      customerName,
      supplierCode,
      supplierName,
      chartOfAccountNo,
      chartofAccountName
    } = transaction || {};

    if (currentPostingKeyType === 'Bank')
      return isNumberType ? bankAccountNo : bankAccountName;
    else if (currentPostingKeyType === 'Customer')
      return isNumberType ? customerCode : customerName;
    else if (currentPostingKeyType === 'Vendor')
      return isNumberType ? supplierCode : supplierName;
    else if (currentPostingKeyType === 'GL')
      return isNumberType ? chartOfAccountNo : chartofAccountName;
    return '';
  }

  // add transaction success function
  const onSuccess = (message) => {
    notifySuccess(message);
    setPostedEditModal(false);
    reset();
    refetch();
    closebtn();
  };
  const { mutate } = usePost(API.PostTransaction, onSuccess);
  const { mutate: reviewMutate } = usePost(API.AddVoucherReview, onSuccess);
  const { mutate: updateVoucherPosting } = usePost(
    API.UpdateTransaction,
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
      toast.error('Must be select one transaction');
      return;
    }

    saveConfirmation()?.then((output) => {
      if (output?.isConfirmed) {
        mutate([{ transNo: transNo?.trim()?.toString() }]);
      }
    });
  };

  const _handleSubmit = (data) => {
    const payload = {
      ...data,
      prePostingTransactionId: prePostingTransactionId,
      transactionNo: transNo?.trim()
    };

    reviewMutate(payload);
  };
  const onSubmit = (data) => {
    const payload = {
      ...data,
      id: prePostingTransactionId
    };
    updateVoucherPosting(payload);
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
    prePostingTransactionId,
    transactionMasterId,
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
            className={`btn btn-success shadow sharp`}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className="mt-4">
        <Table className={`table-responsive table-bordered`}>
          <thead className="thead-white "></thead>
          <thead>
            <tr>
              <td className="p-2">
                <span className="fw-bolder">Document No.: </span>
                {transNo}
              </td>

              <td className="p-2  text-end">
                <span className="fw-bolder">Document Date: </span>
                {transDate ? dateFormatterUTC(transDate) : ''} &emsp;
                <span className="fw-bolder">Posting Status:</span>
                {prePostingTransactionId > 0
                  ? ' Un Posted'
                  : transactionMasterId > 0
                    ? ' Posted'
                    : ''}
              </td>
            </tr>
          </thead>
        </Table>

        <Table responsive className="table-bordered table-container">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="fs-6 fw-normal py-1">
                SL
              </th>
              <th scope="col" className="fs-6 fw-normal py-1">
                Posting Key
              </th>
              <th scope="col" className="fs-6 fw-normal py-1">
                Account Number
              </th>
              <th scope="col" className="fs-6 fw-normal py-1">
                Account Name
              </th>
              <th scope="col" className="fs-6 fw-normal py-1">
                SPGL
              </th>
              <th scope="col" className="fs-6 fw-normal py-1 text-end">
                Dr. Amount
              </th>
              <th scope="col" className="fs-6 fw-normal py-1 text-end">
                Cr. Amount
              </th>
              <th scope="col" className="fs-6 fw-normal py-1">
                Remarks / Note
              </th>
            </tr>
          </thead>

          <tbody>
            {cModuleWiseTransactionDetails?.length === 0 ? (
              <TableNoDataFound colSpan={7} />
            ) : (
              cModuleWiseTransactionDetails?.map((item = {}, index) => {
                return (
                  <Fragment key={index}>
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="">{item?.postingKeyName ?? ''}</td>
                      <td className="">
                        {getAccountNameNumberByPostingKey({
                          currentPostingKeyType: postingKeyTypesMap?.get(
                            item?.postingKeyType
                          ),
                          transaction: item,
                          type: 'number'
                        })}
                      </td>

                      <td className="">
                        {getAccountNameNumberByPostingKey({
                          currentPostingKeyType: postingKeyTypesMap?.get(
                            item?.postingKeyType
                          ),
                          transaction: item,
                          type: 'name'
                        })}
                      </td>

                      <td className="">
                        {item?.indicator ? `${item?.indicator}` : ''}
                      </td>

                      <td className="text-end">
                        {item?.drCrAmount > 0
                          ? amountFormatter(item?.drCrAmount)
                          : 0}
                      </td>

                      <td className="text-end">
                        {item?.drCrAmount < 0
                          ? amountFormatter(-item?.drCrAmount)
                          : 0}
                      </td>
                      <td
                        className=""
                        style={{
                          maxWidth: '300px',
                          wordWrap: 'break-word',
                          whiteSpace: 'normal'
                        }}>
                        {item?.accountParticular ?? ''}
                      </td>
                    </tr>
                  </Fragment>
                );
              })
            )}
            <tr>
              <td colSpan="4"></td>
              <td className="text-end">Total Amount :</td>
              <td className="text-end">
                {amountFormatter(totalDrCrAmount) || ''}
              </td>
              <td className="text-end">
                {amountFormatter(totalDrCrAmount) || ''}
              </td>
            </tr>
          </tbody>
        </Table>

        <Table className={`table-responsive table-bordered`}>
          <thead className="thead-white "></thead>
          <thead>
            <tr>
              <td className="p-2 " colSpan={4}>
                <div className="d-flex gap-2 align-items-center w-100">
                  <span className="w-25">Amount In Words : </span>
                  <input
                    className="px-2 py-1 w-75 rounded-1 border"
                    type="text"
                    value={totalDrCrAmountInWords()}
                    disabled
                  />
                </div>
              </td>
            </tr>
            <tr>
              <td className="p-2 " colSpan={4}>
                <div className="d-flex gap-2 align-items-center w-100">
                  <span className="w-25">Narration : </span>
                  <textarea
                    className="px-2 py-1 w-75 rounded-1"
                    rows={1}
                    disabled={disabledNarration}
                    {...register('genParticular')}
                  />
                </div>
              </td>
            </tr>
            <tr>
              <td className="p-2" colSpan={2}>
                Entry User : {entryUser ?? ''}
              </td>
              <td className="p-2" colSpan={2}>
                Posting User : {postingUser ?? ''}
              </td>
            </tr>
            <tr>
              <td className="p-2" colSpan={2}>
                Entry Date : {entryDate ? dateFormatterUTC(entryDate) : ''}
              </td>
              <td className="p-2" colSpan={2}>
                Posting Date :{' '}
                {postingDate ? dateFormatterUTC(postingDate) : ''}
              </td>
            </tr>
          </thead>
        </Table>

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
      </div>
    </Fragment>
  );
}
