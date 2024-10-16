import React, { useState } from 'react';
import { Button, Container, Row, Col } from 'react-bootstrap';
import moment from 'moment/moment';
import { CancelAction } from '../../../../shared/components/table/CustomTableActions';
import CustomModal from '../../../../shared/components/CustomModal';
import {
  CustomDatePicker,
  CustomInput
} from '../../../../shared/hook-form-components';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { schema } from './ReservationValidation';
import { usePutMutation } from '../../../../shared/api/Mutations';
import { useHotelPut } from '../../../api/hotelQueryClient';

export const CancelActionComponent = ({ data, refetch }) => {
  const { id, cancellationReason } = data;
  const [showModal, setShowModal] = useState(false);

  // const { data: refundAmountValue } = useGetQuery(
  //   ['refundAmount'],
  //   `booking/refundAmount/${id}`,
  //   {
  //     onSuccess: (res) => {
  //       setValue('refundAmount', res?.refundAmount);
  //     },
  //     enabled: showModal
  //   }
  // );

  const {
    mutate: PutCancelMutation,
  } = useHotelPut(`/bookings/${id}/cancellation`, {
    onSuccess: (response) => {
      setShowModal(false);
    }
  });

  const { handleSubmit, control } = useHookForm({
    defaultValues: {
      cancellationDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      // refundAmount: null,
      cancellationRemarks: null
    },
    schema: schema
  });

  const handleCancel = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const onSubmitModal = (formData, isApprove) => {
    const { refundAmount, cancellationRemarks, cancellationDate } = formData;
    const data = {
      cancellationDate: cancellationDate,
      // refundAmount: parseInt(refundAmount),
      cancellationRemarks: cancellationRemarks,
      isApprove: isApprove
    };
    const updatePayload = { ...data };
    PutCancelMutation(updatePayload);
  };

  return (
    <>
      <CancelAction onCLick={handleCancel}></CancelAction>
      <CustomModal
        title="Cancel Booking"
        showModal={showModal}
        onClose={handleCloseModal}>
        <form
          className="form-validation"
          onSubmit={handleSubmit((formData) => onSubmitModal(formData, true))}>
          <Container fluid>
            <Row className="mb-3">
              <CustomDatePicker
                control={control}
                isDisabled={true}
                label="Cancel Date"
                name="cancellationDate"
                format="DD MMMM yyyy"
                placeholder="As on date, DD MMMM yyyy"
              />
            </Row>
            {/* <Row className="mb-3">
              <CustomInput
                name="refundAmount"
                type="number"
                conditions={{ disabled: true }}
                isNumberLeftAlign={true}
                control={control}
                label="Refund Amount"
                placeholder="Refund Amount"
              />
            </Row> */}
            <Row className="mb-3">
              <CustomInput
                control={control}
                name="cancellationReason"
                conditions={{ disabled: true }}
                isMultiline
                label="Cancellation Reason"
                defaultValue={cancellationReason}
              />
            </Row>
            <Row className="mb-3">
              <CustomInput
                name="cancellationRemarks"
                control={control}
                isMultiline
                label="Cancellation Remarks"
                placeholder="Cancellation Remarks"
                isRequired
              />
            </Row>
            <div className="d-flex justify-content-end align-items-end">
              <div className="d-flex justify-content-end align-items-end gap-2 pe-4">
                <Button
                  style={{ minWidth: '60%', maxWidth: '60%' }}
                  onClick={handleSubmit((formData) =>
                    onSubmitModal(formData, false)
                  )}
                  variant="danger"
                  type="button">
                  Reject
                </Button>
                <Button
                  style={{ minWidth: '60%', maxWidth: '60%' }}
                  onClick={handleSubmit((formData) =>
                    onSubmitModal(formData, true)
                  )}
                  variant="secondary"
                  type="button">
                  Approve
                </Button>
              </div>
            </div>
          </Container>
        </form>
      </CustomModal>
    </>
  );
};
