import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import { useTourQuery } from '../../../../tour/tour-api/tourQueryClient';
import { exportPdfAndSaveAsync } from '../../../../utilities/exportPdfUtils';
import BookingDetailsInvoiceCopy from '../../Common/ReportTemplates/BookingDetails/BookingDetailsInvoiceCopy';


const BookingDetailsInvoice = () => {

    const bookingPackageID = 10028;

    const res = useTourQuery([], `/tourReports/bookingInvoice/${bookingPackageID}`)
    const [bookingDetailsPreview, setBookingDetailsPreview] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);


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



    return (
        <div>
            <button onClick={handleShow}>Booking Details Preview</button>
            <Modal show={bookingDetailsPreview} onHide={handleClose} centered size="xl">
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
                <Modal.Body>
                    <BookingDetailsInvoiceCopy ref={myRef} data={res} />
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default BookingDetailsInvoice;