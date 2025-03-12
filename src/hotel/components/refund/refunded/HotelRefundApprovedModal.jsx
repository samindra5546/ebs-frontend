import CustomModal from '../../../../shared/components/CustomModal';
import * as yup from 'yup';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { CustomInput } from '../../../../shared/hook-form-components';
import { useGetQuery, usePostMutation } from '../../../../shared/api/Mutations';
import CustomFileUploader from '../../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import {
  MAX_IMAGE_FILE_SIZE_IN_BYTE,
  MAX_PDF_FILE_SIZE_IN_BYTE,
  validateFile,
  validateImage
} from '../../../../shared/components/custom-uploader/common/utils';
import {
  HOTEL_REFUND_API_ENDPOINTS,
  HOTEL_REFUND_ROUTES
} from '../../../constants/constants';
import Loader from '../../../../flight/components/SharedLayouts/Loader';
import { useNavigate } from 'react-router-dom';

export const HotelRefundApprovedModal = ({
  showModal,
  onClose,
  id,
  refetch
}) => {
  const { data: refundDetails, isFetching: isLoading } = useGetQuery(
    ['refundDetails', id],
    `refund/details/${id}`,
    {
      enabled: !!id
    }
  );

  return (
    <CustomModal title="Refunded" showModal={showModal} onClose={onClose}>
      <RefundDetailsContent
        id={id}
        isLoading={isLoading}
        onClose={onClose}
        refundDetails={refundDetails}
        refetch={refetch}
      />
    </CustomModal>
  );
};

function RefundDetailsContent({
  isLoading,
  refundDetails,
  id,
  onClose,
  refetch
}) {
  const navigate = useNavigate();

  const { mutateAsync } = usePostMutation(HOTEL_REFUND_API_ENDPOINTS.refunded);

  const { control, handleSubmit, reset } = useHookForm({
    schema: HotelInitiateRefundFormSchema,
    defaultValues: hotelInitiateRefundFormDefaultValues
  });

  if (isLoading) return <LoadingUI />;

  if (!refundDetails) return <NoDataUI />;

  const onSubmit = async (data) => {
    if (!data) return;

    const formData = new FormData();
    formData.append('bookingId', id);
    formData.append('remarks', data?.remarks || null);
    formData.append('transactionId', data?.transactionId || null);
    formData.append('attachment', data?.attachment || null);

    await mutateAsync(formData);

    if (refetch) {
      refetch();
    }

    reset();
    onClose();

    // navigate(HOTEL_REFUND_ROUTES.reservationList);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="row my-3">
        <div className="col-lg-4">
          <span className="col-form-label fs-5 mb-0 pe-none">
            Booking Number
          </span>
        </div>
        <div className="col-lg-8">
          <span className="col-form-label fs-5 mb-0 pe-none">
            {refundDetails?.bookingNumber}
          </span>
        </div>
      </div>

      <div className="row my-3">
        <div className="col-lg-4">
          <span className="col-form-label fs-5 mb-0 pe-none">
            Total Paid Amount
          </span>
        </div>
        <div className="col-lg-8">
          <span className="col-form-label fs-5 mb-0 pe-none">
            {refundDetails?.totalPaidAmount}
          </span>
        </div>
      </div>

      <div className="row my-3">
        <div className="col-lg-4">
          <span className="col-form-label fs-5 mb-0 pe-none">
            Refund Amount
          </span>
        </div>
        <div className="col-lg-8">
          <span className="col-form-label fs-5 mb-0 pe-none">
            {refundDetails?.refundAmount}
          </span>
        </div>
      </div>

      <div className="row my-3">
        <div className="col-lg-4">
          <span className="col-form-label fs-5 mb-0 pe-none">
            Payment Method
          </span>
        </div>
        <div className="col-lg-8">
          <span className="col-form-label fs-5 mb-0 pe-none">
            {refundDetails?.paymentMethod}
          </span>
        </div>
      </div>

      <div className="my-3">
        <CustomInput
          label="Remarks"
          control={control}
          name="remarks"
          isMultiline
          isRequired
        />
      </div>

      <div className="my-3">
        <CustomInput
          label="Transaction ID"
          control={control}
          name="transactionId"
          isRequired
        />
      </div>

      <div className="row my-3">
        <div className="col-lg-4">
          <span className="col-form-label fs-5 mb-0 pe-none">
            Attachment
            <span className="text-danger ps-1">*</span>
          </span>
        </div>
        <div className="col-lg-8">
          <CustomFileUploader.Single
            control={control}
            name="attachment"
            btnText="Browse"
            acceptedFileTypes={{
              'image/*': [],
              'application/pdf': []
            }}
          />
        </div>
      </div>

      <div className="mt-3 mb-5">
        <div className="row">
          <div className="form-group p-0">
            <div className="col-lg-12 p-0 text-end">
              <button type="submit" className="btn btn-primary me-3">
                Save
              </button>
              <button
                type="button"
                className="btn btn-danger me-3"
                onClick={reset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

const HotelInitiateRefundFormSchema = yup.object({
  remarks: yup.string().required('Remarks is required'),
  attachment: yup
    .mixed()
    .test(
      'is-valid-attachment',
      'Attachment must be a valid image or file',
      async (value) => {
        if (!value) return true;

        // Check if it's a valid image
        const isValidImage = await validateImage({
          isRequired: true,
          maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
        }).isValid(value);

        // Check if it's a valid file
        const isValidFile = await validateFile({
          isRequired: true,
          maxSizeInByte: MAX_PDF_FILE_SIZE_IN_BYTE
        }).isValid(value);

        return isValidImage || isValidFile;
      }
    )
    .nonNullable('Please provide attachment'), // Allow null value,
  // paymentMode: yup.string().required('Payment mode is required'),
  transactionId: yup.string().required('Transaction id is required')
});

const hotelInitiateRefundFormDefaultValues = {
  remarks: '',
  attachment: null,
  paymentMode: '',
  transactionId: ''
};

function LoadingUI() {
  return (
    <div className="booking-preview-loading-wrapper">
      <Loader size={80} />
    </div>
  );
}

function NoDataUI() {
  return (
    <div className="booking-preview-no-data-wrapper">
      <p className="no-data-title">No data found</p>
    </div>
  );
}

