import { useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from 'react';
import { Modal } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import { exportPdfAndSaveAsync } from "../../../../../../utils/exportPdfUtils";
import BookingDetailsCopy from "../../../../Common/ReportTemplates/BookingDetails/BookingDetailsInvoice";
import CustomLoading from "../../../../SharedLayouts/CustomLoading";

const DownloadBookingDetails = ({
    open = false,
    handleClose = console.log,
    bookingId = "",
}) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const { data: { data: ticketData = {} } = {}, isLoading: ticketDataLoading } =
        useQuery([`/api/AllTicket/GetETicketReportInformation/${bookingId}`], {
            cacheTime: 0,
        });

    const printRef = useRef();
    const handlePrint = useReactToPrint({
        content: () => printRef?.current,
    });

    const handleDownloadPdf = async () => {
        setIsDownloading(true);

        await exportPdfAndSaveAsync(
            printRef,
            `E-Ticket of Booking ID ${ticketData?.bookingId}`,
        );

        setIsDownloading(false);
    };

    return (<Modal
        show={open}
        onHide={handleClose}
        aria-labelledby="download-eticker-preview-modal"
        centered
        size="xl"
        className="h-100"
    >
        <Modal.Header closeButton>
            <Modal.Title
                id="download-eticker-preview-modal"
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
        <Modal.Body className="m-0 p-0">
            {ticketDataLoading ? (
                <CustomLoading />
            ) : (
                <div className="d-flex justify-content-center modal-eticket-container pb-4">
                    <BookingDetailsCopy ref={printRef} ticketData={ticketData} />
                </div>
            )}
        </Modal.Body>
    </Modal>)
}

export default DownloadBookingDetails