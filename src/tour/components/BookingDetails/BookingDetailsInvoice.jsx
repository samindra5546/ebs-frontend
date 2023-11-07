import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import BookingDetailsInvoiceCopy from '../../../admin/Components/Common/ReportTemplates/BookingDetails/BookingDetailsInvoiceCopy';
import { exportPdfAndSaveAsync } from '../../../utils/exportPdfUtils';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import BookingDetailsEmail from './BookingDetailsEmail';


const BookingDetailsInvoice = () => {

    const bookingPackageID = 10028;

    const res = useTourQuery([], `/tourReports/bookingInvoice/${bookingPackageID}`)
    const [bookingDetailsPreview, setBookingDetailsPreview] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState('emailConfig');


    const myRef = useRef();
    const handlePrint = useReactToPrint({
        content: () => myRef.current,
    });
    const handleClose = () => setBookingDetailsPreview(false);
    const handleShow = () => setBookingDetailsPreview(true);

    const handleDownloadPdf = async () => {
        setIsDownloading(true);

        await exportPdfAndSaveAsync(
            myRef,
            `Booking Details `,
        );

        setIsDownloading(false);
    };

    const handleButtonClick = (component) => {
        setSelectedComponent(component);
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
                        <button
                            className="btn btn-primary"
                            disabled={isDownloading}
                            onClick={handleDownloadPdf}
                        >
                            Download
                        </button>
                        <button className="btn btn-primary" onClick={handlePrint}>
                            Print
                        </button>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body >
                    <div>
                        <div className='border-bottom py-0'>
                            <button
                                className={`buttonStyle ${selectedComponent === 'emailConfig' ? ' active' : 'pageButton'
                                    }`}
                                onClick={() => handleButtonClick('emailConfig')}
                            >
                                Email Configuration
                            </button>
                            <button
                                className={`border-0 bg-white pe-4 py-2 ${selectedComponent === 'invoicePreview' ? 'active' : ''
                                    }`}
                                onClick={() => handleButtonClick('invoicePreview')}
                            >
                                Invoice Preview
                            </button>
                        </div>

                        <div className='modalSection'>
                            {selectedComponent === 'emailConfig' && <BookingDetailsEmail />}
                            {selectedComponent === 'invoicePreview' && (
                                <BookingDetailsInvoiceCopy ref={myRef} data={res} />
                            )}
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default BookingDetailsInvoice;