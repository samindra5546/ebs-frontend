import { Button, Col, Container, Row } from 'react-bootstrap';
import { useHotelPatch } from '../../../api/hotelQueryClient';
import useHookForm from '../../../../shared/hooks/useHookForm';
import CustomModal from '../../../../shared/components/CustomModal';
import { CustomInput } from '../../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { hotelReferenceSchema } from './ReservationValidation';
import { SingleFileUploader } from '../../../../shared/components/custom-uploader/custom-file-uploader/SingleFileUploader';

export const ReservationModal = ({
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

  const onSubmitModal = async (formData) => {
    console.log('🚀 ~ onSubmitModal ~ formData:', formData);

    try {
      const base64File = await fileToBase64(formData?.file);

      const payload = {
        hotelReference: formData?.hotelReference,
        purchaseAmount: parseInt(formData?.purchaseAmount),
        file: base64File || undefined // Ensures no unnecessary null values
      };

      console.log('🚀 ~ onSubmitModal ~ payload:', payload);

      await PutBookingMutation(payload);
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
          <Row className="mb-3">
            <h4 className="border-bottom">Contact</h4>
            <Col md={4}>
              <p className="text-muted">Full Name</p>
              <p>{editData?.customerName}</p>
            </Col>
            <Col md={4}>
              <p className="text-muted">Email</p>
              <p>{editData?.customerEmail}</p>
            </Col>
            <Col md={4}>
              <p className="text-muted">Phone</p>
              <p>{editData?.customerContact}</p>
            </Col>
          </Row>
          {(editData?.airportTransfer ||
            editData?.extraBed ||
            editData?.higherFloor ||
            editData?.roomDecoration) && (
            <Row className="mb-3">
              <h4 className="border-bottom">Additional Requests</h4>
              {editData?.airportTransfer && (
                <Col md={4}>
                  <p>Airport Transfer</p>
                </Col>
              )}
              {editData?.extraBed && (
                <Col md={4}>
                  <p>Extra Bed</p>
                </Col>
              )}
              {editData?.higherFloor && (
                <Col md={4}>
                  <p>Room On a Higher Floor</p>
                </Col>
              )}
              {editData?.roomDecoration && (
                <Col md={4}>
                  <p>Decorations in Room</p>
                </Col>
              )}
            </Row>
          )}
          <Row className="mb-3">
            <h4 className="border-bottom">Room Preference</h4>
            <Col md={4}>
              {editData?.smokingAllowed ? <p>Smoking</p> : <p>Non-Smoking</p>}
            </Col>
          </Row>
          {editData?.cancellationReason?.length > 0 && (
            <Row className="mb-3">
              <h4 className="border-bottom">Cancellation Reason</h4>
              <Col md={4}>
                <p>{editData?.cancellationReason}</p>
              </Col>
            </Row>
          )}
          {editData?.remarks && (
            <Row className="mb-3">
              <h4 className="border-bottom">Remarks</h4>
              <Col md={12}>
                <p className="text-muted text-justify">{editData?.remarks}</p>
              </Col>
            </Row>
          )}
          <Row>
            <Col md={6}>
              <CustomInput
                name="hotelReference"
                control={control}
                inlineLabel={false}
                isRequired
                label="Hotel Reference"
                placeholder="Write Hotel Reference"
                defaultValue={editData?.hotelReference}
              />
            </Col>
          </Row>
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
