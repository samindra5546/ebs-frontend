import { Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { saveConfirmation } from '../../../flight/helpers/swalConfirmations';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import toWords from '../../utils/numberToWordsBD';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import CommonTable from '../common/CommonTable';
import CommonTooltip from '../common/CommonTooltip';
import transactionPDFMaker from '../pdf/transactionPDFMaker';
import PreviewInvoiceAttachments from './PreviewInvoiceAttachments';

export default function ViewPostedUnPostedInvoiceDetails({
  closebtn = () => {},
  voucherInfo,
  voucherDetails,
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
    postingBy,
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
    formState: { errors }
  } = useForm({
    defaultValues: {},
    values: {
      genParticular: genParticular
    }
  });

  const headingsVoucherDetails = [
    { label: 'Posting Key',  key: 'postingKeyName' },
    { label: 'Account No',  key: 'accNo' },
    { label: 'Account Name',  key: 'accName' },
    { label: 'SPGL', className: '', key: 'indicator' },
    {
      label: 'Dr. Amount',
      className: ' text-end',
      key: 'drAmount',
      render: (value) => amountFormatter(value)
    },
    {
      label: 'Cr. Amount',
      className: 'text-end',
      key: 'crAmount',
      render: (value) => amountFormatter(value)
    },
    {
      label: 'Remarks/Note',
      key: 'accountParticular',
      style: {
        maxWidth: '150px',
        wordWrap: 'break-word',
        whiteSpace: 'normal'
      }
    }
  ];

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
    postingBy,
    postingDate,
    prePostingTransactionId,
    transactionMasterId,
    voucherCategory
  });

  return (
    <div className="card">
      <div
        // style={{ border: '1px solid red' }}
        className="d-flex justify-content-end gap-2">
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className={`btn btn-primary shadow sharp`}
            // disabled={isLoading}
          >
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>
        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, 'Transaction Details')}
            className={`btn btn-success shadow sharp`}
            // disabled={isLoading}
          >
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className="card-body">
        {Object.keys(voucherInfo).length > 0 && (
          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', paddingLeft: '2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              Viewed Info
            </legend>
            <div className="d-flex gap-3 flex-wrap m-3 fs-3">
              {entryUser && (
                <Badge bg="info" className="flex-grow-1">
                  Entry User - {entryUser}
                </Badge>
              )}
              {transNo && (
                <Badge bg="info" className="flex-grow-1">
                  Document No - {transNo}
                </Badge>
              )}
              {transDate && (
                <Badge bg="success" className="flex-grow-1">
                  Document Date - {formatDatewithMonth(transDate)}
                </Badge>
              )}
              {/* {clearingDate && (
                <Badge bg="primary" className="flex-grow-1">
                  Document Date - {formatDatewithMonth(clearingDate)}
                </Badge>
              )} */}
              {voucherCategory && (
                <Badge bg="secondary" className="flex-grow-1">
                  Document Type - {voucherCategory}
                </Badge>
              )}
            </div>
          </fieldset>
        )}

        <fieldset
          className="border rounded"
          style={{ marginBottom: '2%', paddingLeft: '2%' }}>
          <legend className="float-none w-auto fs-4 fw-bold">
            Voucher Info
          </legend>
          <CommonTable
            headings={headingsVoucherDetails}
            data={voucherDetails}
            page={0}
            disablePagination={true}
            size={0}>
            <tr>
              <td colSpan="4"></td>
              <td className="text-end">Total Amount</td>
              <td className="text-end">
                {amountFormatter(totalDrCrAmount || '')}
              </td>
              <td className="text-end">
                {amountFormatter(totalDrCrAmount || '')}
              </td>
            </tr>
          </CommonTable>
        </fieldset>
        <Row>
          <Col xs={3}>
            <Form.Label className="flex align-items-center fw-bold">
              Amount In Words
            </Form.Label>
          </Col>
          <Col>
            <Form.Control
              type="text"
              value={totalDrCrAmountInWords()}
              disabled
            />
          </Col>
        </Row>
        <Row className="mt-2">
          <Col xs={3}>
            <Form.Label className="flex align-items-center fw-bold">
              Narration
            </Form.Label>
          </Col>
          <Col>
            <Form.Control
              as="textarea"
              rows={2}
              disabled={disabledNarration}
              {...register('genParticular')}
              // onChange={handleKeyPress}
            />
          </Col>
        </Row>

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
    </div>
  );
}

