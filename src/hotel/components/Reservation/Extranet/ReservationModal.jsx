import { Button, Col, Container, Row } from 'react-bootstrap';
import { useHotelPatch } from '../../../api/hotelQueryClient';
import useHookForm from '../../../../shared/hooks/useHookForm';
import CustomModal from '../../../../shared/components/CustomModal';
import { CustomInput } from '../../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { hotelReferenceSchema } from './ReservationValidation';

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

  const onSubmitModal = (formData) => {
    const payload = {
      //id: editDataId,
      hotelReference: formData?.hotelReference
    };
    PutBookingMutation({
      ...payload
    });
  };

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
