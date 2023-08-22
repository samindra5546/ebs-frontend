import { useMutation } from "@tanstack/react-query";
import html2pdf from "html3pdf";
import { useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import globalAxiosInstance from "../../../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../../../helper/validationMessageHandler";
import TicketCopy from "../../../../../Pages/Reports/TicketCopy";
import { notifySuccess } from "../../../../SharedLayouts/Toaster";

const SendETicketEmail = ({
  open = false,
  handleClose = console.log,
  ticketData,
}) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const printRef = useRef();

  const { mutate: emailEticketMutation } = useMutation(
    (payload) =>
      globalAxiosInstance.post("/api/AllTicket/SendEMailForETicket", payload),
    {
      onSuccess: ({ data }) => {
        handleClose();
        notifySuccess(data?.message);
      },
      onError: handleOnErrorValidationMessage,
      onSettled: () => setIsMailSending(false),
    }
  );

  // letter page size
  let pageHeight = 1100;
  let pageWidth = 850;

  const handleDownloadPdf = async () => {
    setIsMailSending(true);
    const element = printRef.current;
    let opt = {
      margin: [0, -0.08],
      filename: `E-Ticket Invoice for Booking ${ticketData?.bookingId}`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scrollX: 0,
        scrollY: 0,
        quality: 3,
        scale: 2,
      },
      jsPDF: {
        unit: "pt",
        format: [pageHeight, pageWidth],
        orientation: "portrait",
      },
      pagebreak: { mode: ["avoid-all", "css", "legacy"] },
    };

    // New Promise-based usage:
    const pdf = await html2pdf()
      .set(opt)
      .from(element)
      .outputPdf("datauristring");

    const pdfBase64String = pdf.replace(
      /^data:application\/pdf;filename=generated.pdf;base64,/,
      ""
    );

    emailEticketMutation({
      bookingId: 8,
      base64Html: pdfBase64String,
    });
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title
          id="download-eticker-preview-modal"
          className="d-flex gap-3"
        >
          <button
            className="btn btn-primary"
            disabled={isMailSending}
            onClick={handleDownloadPdf}
          >
            Send as E-mail
          </button>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0">
        <div className="d-flex justify-content-center">
          <TicketCopy ref={printRef} ticketData={ticketData} />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default SendETicketEmail;
