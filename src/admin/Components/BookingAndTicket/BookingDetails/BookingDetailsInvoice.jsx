import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { useReactToPrint } from 'react-to-print';
import { useTourQuery } from '../../../../tour/tour-api/tourQueryClient';
import { exportPdfAndSaveAsync } from '../../../../utils/exportPdfUtils';
import BookingDetailsInvoiceCopy from '../../Common/ReportTemplates/BookingDetails/BookingDetailsInvoiceCopy';
import BookingDetailsEmail from './BookingDetailsEmail';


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
                    <Tabs
                        defaultActiveKey="email"
                    >
                        <Tab eventKey="email" title="Email" >
                            <BookingDetailsEmail />
                        </Tab>
                        <Tab eventKey="invoice" title="Invoice">
                            <BookingDetailsInvoiceCopy ref={myRef} data={res} />
                        </Tab>
                    </Tabs>

                </Modal.Body>
            </Modal>
        </div>
    );
}

export default BookingDetailsInvoice;