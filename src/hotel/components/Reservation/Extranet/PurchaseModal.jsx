import { Button, Col, Container, Row } from 'react-bootstrap';
import { useHotelPatch } from '../../../api/hotelQueryClient';
import useHookForm from '../../../../shared/hooks/useHookForm';
import CustomModal from '../../../../shared/components/CustomModal';
import { CustomInput } from '../../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { hotelReferenceSchema } from './ReservationValidation';
import { SingleFileUploader } from '../../../../shared/components/custom-uploader/custom-file-uploader/SingleFileUploader';

export const PurchaseModal = ({
  showModal,
  handleCloseModal,
  editData,
  setShowModal,
  editDataId,
  fetchSearchResults
}) => {
  const { mutate: PutBookingMutation, isLoading: isUpdatingBooking } =
    useHotelPatch(`/bookings/${editDataId}`, {
      onSuccess: () => {
        fetchSearchResults();
        setShowModal(false);
      }
    });

  const { handleSubmit, control } = useHookForm({
    resolver: yupResolver(hotelReferenceSchema)
  });

  const fileToBase64 = (file) => {
    if (!file || !(file instanceof File)) return Promise.resolve(null);

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // const onSubmitModal = async (formData) => {
  //   try {
  //     const base64File = await fileToBase64(formData?.file);

  //     const payload = {
  //       hotelReference: formData?.hotelReference,
  //       purchaseAmount: parseInt(formData?.purchaseAmount),
  //       file: base64File || undefined // Ensures no unnecessary null values
  //     };

  //     await PutBookingMutation(payload);
  //   } catch (error) {
  //     console.error('Error converting file to Base64:', error);
  //   }
  // };

  const onSubmitModal = async (formData) => {
    try {
      const base64File = await fileToBase64(formData?.file);

      const payload = {
        hotelReference: formData?.hotelReference,
        purchaseAmount: parseInt(formData?.purchaseAmount),
        file: base64File || undefined // Ensures no unnecessary null values
      };

      // Check if PutBookingMutation is a promise or synchronous function
      const mutationResult = PutBookingMutation(payload);

      // If PutBookingMutation is a promise, you can await it here:
      if (mutationResult instanceof Promise) {
        await mutationResult;
      }
    } catch (error) {
      console.error('Error converting file to Base64:', error);
    }
  };

  // const onSubmitModal = (formData) => {
  //   const payload = {
  //     //id: editDataId,
  //     hotelReference: formData?.hotelReference
  //   };
  //   PutBookingMutation({
  //     ...payload
  //   });
  // };

  return (
    <CustomModal
      title="Update"
      showModal={showModal}
      onClose={handleCloseModal}>
      <form className="form-validation" onSubmit={handleSubmit(onSubmitModal)}>
        <Container fluid>
          <Row className="pt-4">
            <h4 className="border-bottom">purchase Info</h4>
            <Col md={6}>
              <CustomInput
                name="purchaseAmount"
                type="number"
                isNumberLeftAlign
                control={control}
                inlineLabel={false}
                isRequired
                label="Purchase Amount"
                placeholder="Write Purchase Amount"
                defaultValue={editData?.purchaseAmount}
              />
            </Col>
            <Col md={6} className="d-flex flex-column gap-3 pt-3">
              <div className="upload-box p-3 rounded shadow-sm border border-2 d-flex flex-column align-items-start justify-content-start">
                <h6 className="fw-bold text-primary">
                  Upload Invoice <span className="text-red">*</span>
                </h6>

                <SingleFileUploader
                  control={control}
                  name="file"
                  btnText="Choose File"
                  maxSizeInMb={5} // 5MB max file size
                  acceptedFileTypes="application/pdf"
                />

                {/* Show uploaded file name if present */}
                {/* {watch('file') && (
                  <div className="uploaded-file mt-3 p-2 rounded d-flex align-items-center justify-content-between w-100 border">
                    <span
                      className="text-muted text-truncate"
                      title={watch('file').name}>
                      📄 {watch('file').name}
                    </span>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setValue('file', null)}>
                      ❌ Remove
                    </Button>
                  </div>
                )} */}
              </div>
            </Col>
          </Row>
          <Row className="mt-4">
            <Col className="d-flex justify-content-end gap-4">
              <Button
                disabled={isUpdatingBooking}
                variant="secondary"
                type="submit">
                Update
              </Button>
            </Col>
          </Row>
        </Container>
      </form>
    </CustomModal>
  );
};
