import { useMutation, useQuery } from "@tanstack/react-query";
import { toFormData } from "multipart-object";
import React, { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { exportPdfToBase64Async } from "../../../../../utilities/exportPdfUtils";
import flightAPI from "../../../../helpers/flightAPI";
import mutationToaster from "../../../../helpers/mutationToaster";
import TicketCopy from "../../../Common/ReportTemplates/Tickets/TicketCopy";
import DownloadETicket from "./Popups/DownloadETicket";
import EditETicket from "./Popups/EditETicket";
import SendETicketEmail from "./Popups/SendETicketEmail";

const InvoiceRegistryActions = ({ bookingId }) => {
  const navigate = useNavigate();
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const { parentMenu = "" } = useParams();
  const printRef = useRef();

  const { data: { data: emailConfigs = {} } = {} } = useQuery([
    `/api/AllTicket/GetEmailReceiverInforForETicket/${bookingId}`,
  ]);

  const { data: { data: ticketData = {} } = {} } = useQuery(
    [`/api/AllTicket/GetETicketReportInformation/${bookingId}`],
    {
      cacheTime: 0,
    },
  );

  const { mutateAsync: emailEticketMutationAsync } = useMutation((payload) =>
    mutationToaster(
      flightAPI.post("/api/Email/SendEmail", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    ),
  );

  const { mutate: ticketApproveMutation } = useMutation(
    () =>
      mutationToaster(
        flightAPI.put(
          `/api/TicketModeration/TicketStatusUpdateForApprove/${bookingId}`,
        ),
      ),
    {
      onSuccess: async () => {
        const data = { ...emailConfigs };

        data["base64Data"] = await exportPdfToBase64Async(printRef);
        data["body"] = emailConfigs?.htmlBody;
        data[
          "base64FileName"
        ] = `E-Ticket of Booking ID ${ticketData?.bookingId}`;

        await emailEticketMutationAsync(
          toFormData(data, {
            separator: "bracket",
          }),
        );

        navigate(-1);
      },
    },
  );

  const { mutate: ticketMutationEscalate } = useMutation(
    () =>
      mutationToaster(
        flightAPI.put(
          `/api/TicketModeration/TicketStatusUpdateForEscalate/${bookingId}`,
        ),
      ),
    {
      onSuccess: () => {
        navigate(-1);
      },
    },
  );

  const handleTicketApprove = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "Are you sure you want to approve this ticket? Once approved, you can only refund or re-issue it later.",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Approve",
    });

    if (isConfirmed) {
      ticketApproveMutation();
    }
  };

  const handleTicketEscalate = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "Are you sure you want to escalate this ticket? Escalating a ticket means it will be sent to a higher level of support for further assistance.",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Escalate",
    });

    if (isConfirmed) {
      ticketMutationEscalate();
    }
  };

  const ticketActionsButtons = [
    {
      title: "EDIT",
      action: () => setETicketEditModal(true),
      enabled: ["reissue-requests", "all-tickets"].includes(parentMenu),
    },
    {
      title: "DOWNLOAD",
      action: () => setETicketDownloadPreview(true),
      enabled: ["reissue-requests", "all-tickets"].includes(parentMenu),
    },
    {
      title: "MAIL",
      action: () => setETicketEmailPreview(true),
      enabled: ["reissue-requests", "all-tickets"].includes(parentMenu),
    },
    {
      title: "APPROVE",
      action: () => handleTicketApprove(),
      enabled: ["ticket-moderation", "escalated-tickets"].includes(parentMenu),
    },
    {
      title: "ESCALATE",
      action: () => handleTicketEscalate(),
      enabled: ["ticket-moderation"].includes(parentMenu),
    },
    {
      title: "SPLIT",
      action: () => navigate(`split-ticket`),
      enabled: ["refund-requests", "reissue-requests", "all-tickets"].includes(
        parentMenu,
      ),
    },
  ];

  const activatedTicketActionButtons = ticketActionsButtons?.filter(
    (btn) => !!btn.enabled,
  );

  return (
    <>
      {!!activatedTicketActionButtons?.length && (
        <div className="card py-3">
          <div className=" d-flex justify-content-evenly gap-2 custom-button">
            {activatedTicketActionButtons?.map(
              ({ title = "", action = console.log }, idx) => {
                return (
                  <button key={idx} className="btn" onClick={action}>
                    {title} E-TICKET
                  </button>
                );
              },
            )}
          </div>

          <div className="d-none">
            <TicketCopy ref={printRef} ticketData={ticketData} />
          </div>
        </div>
      )}

      {/* Edit Confirm Modal */}
      {!!eTicketEditModal && (
        <EditETicket
          open={!!eTicketEditModal}
          handleClose={() => setETicketEditModal(false)}
          bookingId={bookingId}
        />
      )}

      {/* Download Confirm Modal */}
      {!!eTicketDownloadPreview && (
        <DownloadETicket
          open={!!eTicketDownloadPreview}
          handleClose={() => setETicketDownloadPreview(false)}
          bookingId={bookingId}
        />
      )}

      {/* Email Confirm Modal */}
      {!!eTicketEmailPreview && (
        <SendETicketEmail
          open={!!eTicketEmailPreview}
          handleClose={() => setETicketEmailPreview(false)}
          bookingId={bookingId}
        />
      )}
    </>
  );
};

export default InvoiceRegistryActions;
