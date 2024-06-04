import { useCallback } from 'react';
import { Badge, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import CommonTable from '../../../components/common/CommonTable';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import CommonInputFields from '../../common/CommonInputFields';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import PreviewFiles from '../../ui/PreviewFiles';
import toWords from '../../../utils/numberToWordsBD';
import amountFormatter from '../../../utils/other-text';
function CreateVoucherReviewPost({
  closebtn,
  voucherInfo,
  voucherDetails,
  refetch,
  tabKey,
  postData,
  setPost,
  createById,
  userData,
  attachmentFiles,
  disabledNarration = true,
  setPostedEditModal = () => {}
}) {
  function totalDrCrAmountInWords() {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();

    if (totalDrAmount || totalCrAmount) {
      return toWords.convert(
        totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
      );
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
    control,
    register,
    reset,
    watch,
    setValue,
    formState: { errors },
    setError
  } = useForm({
    defaultValues: {},
    values: {
      genParticular: voucherInfo?.genParticular
    }
  });

  const headingsVoucherDetails = [
    { label: 'Account No', className: 'w-25', key: 'accountNo' },
    { label: 'Account Name', className: 'w-25', key: 'accName' },
    {
      label: 'Dr. Amount',
      className: 'w-25 text-end',
      key: 'drAmount',
      render: (value) => amountFormatter(value)
    },
    {
      label: 'Cr. Amount',
      className: 'w-25 text-end',
      key: 'crAmount',
      render: (value) => amountFormatter(value)
    },
    { label: 'Remarks/Note', className: 'w-25', key: 'accountParticular' }
  ];

  const totalDrCrAmount = useCallback(() => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;
    voucherDetails?.map((item) => {
      if (!item?.drAmount && !item?.crAmount) {
        return;
      }
      totalDrAmount += parseInt(item?.drAmount);
      totalCrAmount += parseInt(item?.crAmount);
    });
    return {
      totalDrAmount,
      totalCrAmount
    };
  }, [voucherDetails]);

  const _handlePostTransaction = () => {
    if (!postData?.length) {
      toast.error('Must be select one transaction');
      return;
    }
    mutate(postData);
  };

  const _handleSubmit = (data) => {
    const payload = {
      ...data,
      prePostingTransactionId: voucherInfo?.prePostingTransactionId,
      transactionNo: voucherInfo?.transNo?.trim()
    };

    reviewMutate(payload);
  };
  const onSubmit = (data) => {
    const payload = {
      ...data,
      id: voucherInfo?.prePostingTransactionId
    };
    updateVoucherPosting(payload);
  };

  // console.log(voucherInfo);

  return (
    <>
      <div className="card">
        <div className="card-body">
          {Object.keys(voucherInfo).length > 0 && (
            <fieldset
              className="border rounded"
              style={{ marginBottom: '2%', paddingLeft: '2%' }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                Viewed Info
              </legend>

              <div className="d-flex gap-3 flex-wrap m-3 fs-3">
                <Badge bg="info" className="flex-grow-1">
                  TNX No - {voucherInfo?.transNo}
                </Badge>
                <Badge bg="success" className="flex-grow-1">
                  TXN Date - {formatDatewithMonth(voucherInfo?.transDate)}
                </Badge>
                <Badge bg="primary" className="flex-grow-1">
                  Value Date - {formatDatewithMonth(voucherInfo?.clearingDate)}
                </Badge>
                <Badge bg="secondary" className="flex-grow-1">
                  Voucher Type - {voucherInfo?.voucherCategory}
                </Badge>
              </div>
            </fieldset>
          )}

          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', paddingLeft: '2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              Voucher Info
            </legend>
            <>
              <CommonTable
                headings={headingsVoucherDetails}
                data={voucherDetails}
                page={0}
                disablePagination={true}
                size={0}>
                <tr>
                  <td colSpan="2"></td>
                  <td className="text-end">Total Amount</td>
                  <td className="text-end">
                    {amountFormatter(totalDrCrAmount()?.totalDrAmount)}
                  </td>
                  <td className="text-end">
                    {amountFormatter(totalDrCrAmount()?.totalCrAmount)}
                  </td>
                </tr>
              </CommonTable>
            </>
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

          <PreviewFiles hideDeleteBtn={true} files={attachmentFiles} />

          {tabKey === 'unpostedTab' && createById !== userData?.id && (
            <form onSubmit={handleSubmit(_handleSubmit)}>
              <fieldset
                className="border rounded"
                style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                <legend className="float-none w-auto fs-4 fw-bold">
                  Review
                </legend>
                <div className="row">
                  <div className="col">
                    <label>
                      {'Review Comment'} <span className="text-danger">*</span>
                    </label>
                    <CommonInputFields
                      // label={'Review Comment'}
                      errors={errors}
                      type={'textarea'}
                      style={{ minHeight: '200px' }}
                      placeholder={'Write here!'}
                      required={true}
                      name={'reviewComment'}
                      control={control}
                      rules={{ required: true }}
                    />
                  </div>
                </div>
              </fieldset>

              <div
                className="d-flex justify-content-center  gap-3"
                style={{ padding: '10px' }}>
                <Button variant="warning" type="submit">
                  Sent Review
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    reset();
                  }}>
                  Clear
                </Button>
              </div>
            </form>
          )}
          <div className="text-center mt-2">
            {tabKey === 'postedTab' && (
              <form onSubmit={handleSubmit(onSubmit)}>
                <Button type="submit" variant="primary" className="mt-2">
                  Update
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default CreateVoucherReviewPost;

