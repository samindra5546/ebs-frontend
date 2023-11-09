import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import EmailConfigurations from '../../../admin/Components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import BookingDetailsInvoiceCopy from '../../../admin/Components/Common/ReportTemplates/BookingDetails/BookingDetailsInvoiceCopy';
import globalAxiosInstance from '../../../helper/axiosInterceptor';
import mailLogo from "../../../images/ticket/mail.svg";
import { exportPdfToBase64Async } from '../../../utils/exportPdfUtils';
import mutationToaster from '../../../utils/mutationToaster';
import { useTourQuery } from '../../tour-api/tourQueryClient';

const schema = yup.object().shape({
    to: yup.array().required('To is required'),
    cc: yup.array(),
    subject: yup.string().required('Subject is required'),
    body: yup.string().required('Body is required'),
    attachment: yup.mixed(),
});

const BookingDetailsInvoice = () => {

    const bookingPackageID = 10028;

    const res = useTourQuery([], `/tourReports/bookingInvoice/${bookingPackageID}`)
    const [bookingDetailsPreview, setBookingDetailsPreview] = useState(false);
    // const [isDownloading, setIsDownloading] = useState(false);
    const [isMailSending, setIsMailSending] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState('emailConfig');
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
    });


    const printRef = useRef();
    // const handlePrint = useReactToPrint({
    //     content: () => myRef.current,
    // });
    const handleClose = () => setBookingDetailsPreview(false);
    const handleShow = () => setBookingDetailsPreview(true);

    // const handleDownloadPdf = async () => {
    //     setIsDownloading(true);

    //     await exportPdfAndSaveAsync(
    //         myRef,
    //         `Booking Details `,
    //     );

    //     setIsDownloading(false);
    // };

    const handleButtonClick = (component) => {
        setSelectedComponent(component);
    };
    const { mutate: emailEticketMutation } = useMutation(
        (payload) =>
            mutationToaster(
                globalAxiosInstance.post("/api/Email/SendEmail", payload, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }),
            ),
        {
            onSuccess: () => {
                console.log("ok");
            },
            onSettled: () => setIsMailSending(false),
        },
    );

    const handleEmailSend = async (data) => {
        setIsMailSending(true);
        data["base64Data"] = await exportPdfToBase64Async(printRef);
        data["to"] = data?.to?.map((e) => e?.value);
        data["cc"] = data?.cc?.map((e) => e?.value);
        data["base64FileName"] = `E-Ticket of Booking ID ${1}`;

        emailEticketMutation(
            toFormData(data, {
                separator: "bracket",
            }),
        );
    };

    return (
        <div>
            <button onClick={handleShow}>Booking Details Preview</button>
            <Modal show={bookingDetailsPreview} onHide={handleClose} centered size="xl" >
                <Modal.Header closeButton>
                    <Modal.Title
                        id="download-booking-details-modal"
                        className="d-flex gap-3"
                    >
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body >
                    <div>
                        <div className='pageButtonSection py-0'>
                            <button
                                className={`buttonStyle ${selectedComponent === 'emailConfig' ? ' active' : 'pageButton'
                                    }`}
                                onClick={() => handleButtonClick('emailConfig')}
                            >
                                <img src={mailLogo} alt="mail logo" width={14} height={14} />
                                <span className='ms-1'>Email Configuration</span>
                            </button>
                            <button
                                className={`buttonStyle ${selectedComponent === 'invoicePreview' ? ' active' : 'pageButton'
                                    }`}
                                onClick={() => handleButtonClick('invoicePreview')}
                            >
                                <img src={mailLogo} alt="mail logo" width={14} height={14} />
                                <span className='ms-1'>Invoice Preview</span>
                            </button>
                        </div>
                        <hr className='horizonLine' />
                        <div className='modalBodySection'>
                            {selectedComponent === 'emailConfig' && <form
                                className="form-valide"
                                onSubmit={handleSubmit(handleEmailSend)}
                            >
                                <EmailConfigurations
                                    reset={reset}
                                    control={control}
                                    isLoading={isMailSending}
                                />
                            </form>}
                            {selectedComponent === 'invoicePreview' && (
                                <BookingDetailsInvoiceCopy ref={printRef} data={res} />
                            )}
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default BookingDetailsInvoice;