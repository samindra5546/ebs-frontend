import CustomModal from '../../../../shared/components/CustomModal';
import * as yup from 'yup';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { CustomInput } from '../../../../shared/hook-form-components';
import { usePostMutation } from '../../../../shared/api/Mutations';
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
import { useNavigate } from 'react-router-dom';

export const HotelRefundApprovedModal = ({
  showModal,
  onClose,
  id,
  refetch
}) => {
  const navigate = useNavigate();

  const { mutateAsync } = usePostMutation(
    HOTEL_REFUND_API_ENDPOINTS.refundInProgress
  );

  const { control, handleSubmit, reset } = useHookForm({
    schema: HotelInitiateRefundFormSchema,
    defaultValues: hotelInitiateRefundFormDefaultValues
  });

  const onSubmit = async (data) => {
    if (!data) return;

    const formData = new FormData();
    formData.append('bookingId', id);
    formData.append('remarks', data?.remarks || null);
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
    <CustomModal
      title="Mark As Refundable"
      showModal={showModal}
      onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CustomInput
          label="Remarks"
          control={control}
          name="remarks"
          isMultiline
          isRequired
        />

        <div className="row my-3">
          <div className="col-lg-4">
            <span className="col-form-label fs-5 mb-0 pe-none">Attachment</span>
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
    </CustomModal>
  );
};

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
          isRequired: false,
          maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
        }).isValid(value);

        // Check if it's a valid file
        const isValidFile = await validateFile({
          isRequired: false,
          maxSizeInByte: MAX_PDF_FILE_SIZE_IN_BYTE
        }).isValid(value);

        return isValidImage || isValidFile;
      }
    )
    .nullable() // Allow null value
});

const hotelInitiateRefundFormDefaultValues = {
  remarks: '',
  attachment: null
};

