import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import EmailConfigurations from '../../../../../flight/components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import CustomLoading from '../../../../../flight/components/SharedLayouts/CustomLoading';
import useGroupFareCreate from '../../../../hooks/useGroupFareCreate';

const SendCancelBookingEmail = ({
  modalOpen = false,
  handleClose = console.log,
  bookingId,
  isCancelBooking = false,
  setIsCancelBooking
}) => {
  const [isMailSending, setIsMailSending] = useState(false);

  // validation schema
  const validationSchema = yup
    .object()
    .shape({
      to: yup.array().min(1, 'Select at least one option'),
      cc: yup.array().notRequired(),
      subject: yup.string().trim().required('Subject is required'),
      body: yup.string().trim().required('Message is required')
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(validationSchema)
  });

  const {
    data: { data: emailConfigs = {} } = {},
    error: emailError = {},
    isLoading: emailConfigsLoading
  } = useQuery(
    [`/api/Email/GetEmailInfoForBookingCancel?bookingId=${bookingId}`],

    {
      enabled: !!isCancelBooking,
      onSuccess: ({ data: emailConfigs = {} }) => {
        setIsCancelBooking(false);
        if (emailConfigs?.subject) {
          reset({
            subject: emailConfigs?.subject,
            body: emailConfigs?.htmlBody,
            to: emailConfigs?.to?.map((mail) => ({ value: mail, label: mail })),
            cc: emailConfigs?.cc?.map((mail) => ({ value: mail, label: mail }))
          });
        }
      }
    }
  );

  const { mutateAsync: emailEticketMutationAsync } = useGroupFareCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data['to'] = data?.to?.map((e) => e?.value);
    data['cc'] = data?.cc?.map((e) => e?.value);
    try {
      await emailEticketMutationAsync(
        toFormData(data, {
          separator: 'bracket'
        })
      ).then(() => {
        handleClose();
      });
    } catch (error) {
      toast.error('Error sending mail');
    }

    setIsMailSending(false);
  };

  return (
    <Modal
      show={modalOpen}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      backdrop="static"
      keyboard={false}
      size="xl">
      <Modal.Header closeButton>
        <h4 className="m-0 p-0">Booking Cancel Email</h4>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 custom-tab-1 modal-ticket-container-body">
        {emailConfigsLoading ? (
          <CustomLoading />
        ) : (
          <>
            {emailConfigs?.subject ? (
              <form
                className="form-valide"
                onSubmit={handleSubmit(handleEmailSend)}>
                <EmailConfigurations
                  reset={reset}
                  control={control}
                  isLoading={isMailSending}
                />
              </form>
            ) : (
              <div className="text-center mt-5">
                <h4>
                  <i className="fa fa-exclamation-triangle text-warning me-2 fs-3" />
                  {emailError?.response?.data?.message ??
                    'Email template not found, Please set the template.'}
                </h4>
              </div>
            )}
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default SendCancelBookingEmail;
