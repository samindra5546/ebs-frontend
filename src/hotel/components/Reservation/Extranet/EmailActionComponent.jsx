import React, { useState } from 'react';
import { Button, Container, Row, Col } from 'react-bootstrap';
//import moment from 'moment/moment';
import { MailAction } from '../../../../shared/components/table/CustomTableActions';
import CustomModal from '../../../../shared/components/CustomModal';
//import useHookForm from '../../../../shared/hooks/useHookForm';
//import { schema } from './ReservationValidation';
import { usePostMutation } from '../../../../shared/api/Mutations';
import { HOTEL_EMAIL_RESEND } from '../../../constants/constants';

export const EmailActionComponent = ({ data }) => {
  const {
    id
    // isCustomerEmailFailed,
    // isSupplierEmailFailed
  } = data;
  const [showModal, setShowModal] = useState(false);

  const { mutate: PostCancelMutation } = usePostMutation(
    `/bookings/${id}/emails`,
    {
      onSuccess: () => {
        setShowModal(false);
      }
    }
  );

  /*const { handleSubmit, control } = useHookForm({
    defaultValues: {
      cancellationDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      // refundAmount: null,
      cancellationRemarks: null
    },
    schema: schema
  });*/

  const handleCancel = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const onSubmitModal = (emailType) => {
    const payload = {
      emailType: emailType,
      refundStatus: data?.currentRefundStatus
    };

    PostCancelMutation(payload);
  };

  return (
    <>
      <MailAction onCLick={handleCancel}></MailAction>
      <CustomModal
        title="Resend Email"
        showModal={showModal}
        onClose={handleCloseModal}>
        <form
          className="form-validation"
          //onSubmit={handleSubmit((formData) => onSubmitModal(formData, 1))}
        >
          <Container fluid>
            {/* <Row className="mb-3 px-2">
              <div className="mb-3 d-flex justify-content-between">
                <h5>Customer Email</h5>
                {isCustomerEmailFailed == false ? (
                  <h5 className="text-success">Success</h5>
                ) : (
                  <h5 className="text-danger">Failed</h5>
                )}
              </div>

              <div className="mb-3 d-flex justify-content-between">
                <h5>Supplier Email</h5>
                {isSupplierEmailFailed == false ? (
                  <h5 className="text-success">Success</h5>
                ) : (
                  <h5 className="text-danger">Failed</h5>
                )}
              </div>
            </Row> */}

            <div className="d-flex justify-content-end align-items-end">
              <div className="d-flex justify-content-end align-items-end gap-2 ">
                {/* {isCustomerEmailFailed == true && ( */}
                <Button
                  style={{}}
                  onClick={() => onSubmitModal(HOTEL_EMAIL_RESEND.customer)}
                  variant="secondary"
                  type="button">
                  Resend Customer Email
                </Button>
                {/* )} */}

                {/* {isSupplierEmailFailed == true && ( */}
                <Button
                  style={{}}
                  onClick={() => onSubmitModal(HOTEL_EMAIL_RESEND.supplier)}
                  variant="secondary"
                  type="button">
                  Resend Supplier Email
                </Button>
                {/* )} */}
              </div>
            </div>
          </Container>
        </form>
      </CustomModal>
    </>
  );
};

