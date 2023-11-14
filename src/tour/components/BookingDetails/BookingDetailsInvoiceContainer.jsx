import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useReactToPrint } from 'react-to-print';
import * as yup from 'yup';
import EmailConfigurations from '../../../admin/Components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import globalAxiosInstance from '../../../helper/axiosInterceptor';
import {
  exportPdfAndSaveAsync,
  exportPdfToBase64Async
} from '../../../utils/exportPdfUtils';
import mutationToaster from '../../../utils/mutationToaster';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import BookingDetailsInvoiceCopy from './BookingDetailsComponents/BookingDetailsInvoiceCopy';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';

import axios from 'axios';

// const schema = yup.object().shape({
//   to: yup.array().required('To is required'),
//   cc: yup.array(),
//   subject: yup.string().required('Subject is required'),
//   body: yup.string().required('Body is required'),
//   attachment: yup.mixed()
// });

const schemaMail = yup.object().shape({
  toMailAddress: yup.string().required('To is required'),
  subject: yup.string().required('Subject is required'),
  mailBody: yup.string().required('Body is required')
});

const BookingDetailsInvoiceConatiner = ({ bookingId, email }) => {
  //   const bookingPackageID = 10028;
  const bookingPackageID = bookingId;

  console.log('bookingPackageID', bookingPackageID);
  console.log('email', email);

  const myRef = useRef();

  const { data } = useTourQuery(
    [],
    `/tourReports/bookingInvoice/${bookingPackageID}`
  );

  const [bookingDetailsPreview, setBookingDetailsPreview] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isMailSending, setIsMailSending] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('emailConfig');
  //   const {
  //     control,
  //     handleSubmit,
  //     reset,
  //     formState: { errors }
  //   } = useForm({
  //     resolver: yupResolver(schema)
  //   });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: { toMailAddress: email },
    resolver: yupResolver(schemaMail)
  });

  const handlePrint = useReactToPrint({
    content: () => myRef.current,
    bodyClass: 'mt-2'
  });
  const handleClose = () => setBookingDetailsPreview(false);
  const handleShow = () => setBookingDetailsPreview(true);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await exportPdfAndSaveAsync(myRef, `Booking Details `);

    setIsDownloading(false);
  };

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };
  const { mutate: emailEticketMutation } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.post('/api/Email/SendEmail', payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
      ),
    {
      onSuccess: () => {
        console.log('ok');
      },
      onSettled: () => setIsMailSending(false)
    }
  );

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data['base64Data'] = await exportPdfToBase64Async(myRef);
    data['to'] = data?.to?.map((e) => e?.value);
    data['cc'] = data?.cc?.map((e) => e?.value);
    data['base64FileName'] = `E-Ticket of Booking ID ${1}`;

    emailEticketMutation(
      toFormData(data, {
        separator: 'bracket'
      })
    );
  };

  const { mutate: sendMailMutate, isLoading: sendMailLoading } = useTourPost(
    `/email/sendmail`,
    {
      onSuccess: (response) => {}
    }
  );

  const handleEmailSend2 = async (data) => {
    console.log('first---', data);
    const formData = new FormData();
    formData.append('toMailAddress', data.toMailAddress);
    formData.append('subject', data.subject);
    formData.append('mailBody', data.mailBody);

    sendMailMutate(formData);
  };
  return (
    <div>
      {/* <button onClick={handleShow}>Booking Details Preview</button> */}
      <Modal
        show={bookingDetailsPreview}
        onHide={handleClose}
        centered
        size="xl">
        <Modal.Header closeButton className="border-0">
          {/* <Modal.Title
                        id="download-booking-details-modal"
                        className="d-flex gap-3"
                    >
                    </Modal.Title> */}
        </Modal.Header>
        <Modal.Body>
          {/* Modal body Section  */}
          <div>
            <div className="pageButtonSection py-0 my-0">
              <button
                className={`buttonStyle ${
                  selectedComponent === 'emailConfig' ? ' active' : 'pageButton'
                }`}
                onClick={() => handleButtonClick('emailConfig')}>
                <i className="material-icons">mail</i>
                <span className="ms-1">Email Configuration</span>
              </button>
              <button
                className={`buttonStyle ${
                  selectedComponent === 'invoicePreview'
                    ? ' active'
                    : 'pageButton'
                }`}
                onClick={() => handleButtonClick('invoicePreview')}>
                <i className="material-icons">confirmation_number</i>
                <span className="ms-1">Invoice Preview</span>
              </button>
            </div>
            <hr className="horizonLine" />

            {/* Button Section  */}
            <div className="d-flex justify-content-end px-4 my-4">
              {selectedComponent === 'invoicePreview' && (
                <div className="d-flex gap-3">
                  <button
                    className="btn btn-primary"
                    disabled={isDownloading}
                    onClick={handleDownloadPdf}>
                    Download
                  </button>
                  <button className="btn btn-primary" onClick={handlePrint}>
                    Print
                  </button>
                </div>
              )}
            </div>

            <div>
              {selectedComponent === 'emailConfig' && (
                <div>
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleEmailSend2)}>
                    <div className="row">
                      <div className="col-md-12">
                        <label className="form-label">
                          To
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="To"
                          {...register('toMailAddress')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.toMailAddress?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-12">
                        <label className="form-label">
                          Subject
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Subject"
                          {...register('subject')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.subject?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="row mt-3">
                      <div className="col-md-12">
                        <label className="form-label">
                          Body
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="">
                          <MyJoditEditor
                            //   value={formData?.exclusion ?? ''}
                            control={control}
                            name="mailBody"
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.mailBody?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <button
                        className="btn btn-secondary float-end"
                        type="submit">
                        Send Mail
                      </button>
                    </div>
                  </form>
                </div>
                // <form
                //   className="form-valide"
                //   onSubmit={handleSubmit(handleEmailSend)}>
                //   <EmailConfigurations
                //     reset={reset}
                //     control={control}
                //     isLoading={isMailSending}
                //   />
                // </form>
              )}
              {selectedComponent === 'invoicePreview' && (
                // <div className='shadow shadow-lg'>
                <BookingDetailsInvoiceCopy ref={myRef} data={data} />
                // </div>
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BookingDetailsInvoiceConatiner;
