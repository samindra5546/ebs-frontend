import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../../../helper/axiosInterceptor";
import mutationToaster from "../../../../../utils/mutationToaster";
import DownloadETicket from "./Popups/DownloadETicket";
import EditETicket from "./Popups/EditETicket";
import SendETicketEmail from "./Popups/SendETicketEmail";

const InvoiceRegistryActions = ({ bookingId }) => {
  const navigate = useNavigate();
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const [searchParams] = useSearchParams();
  const listReference = searchParams.get("ref") || "";

  const { mutate: ticketApproveMutation } = useMutation(
    () =>
      mutationToaster(
        globalAxiosInstance.put(
          `/api/TicketModeration/TicketStatusUpdateForApprove/${bookingId}`,
        ),
      ),
    {
      onSuccess: () => {
        navigate(-1);
      },
    },
  );

  const { mutate: ticketMutationEscalate } = useMutation(
    () =>
      mutationToaster(
        globalAxiosInstance.put(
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
      enabled: ["reissue-requests", "all-tickets"].includes(listReference),
    },
    {
      title: "DOWNLOAD",
      action: () => setETicketDownloadPreview(true),
      enabled: ["reissue-requests", "all-tickets"].includes(listReference),
    },
    {
      title: "MAIL",
      action: () => setETicketEmailPreview(true),
      enabled: ["reissue-requests", "all-tickets"].includes(listReference),
    },
    {
      title: "APPROVE",
      action: () => handleTicketApprove(),
      enabled: ["ticket-moderation", "escalated-tickets"].includes(
        listReference,
      ),
    },
    {
      title: "ESCALATE",
      action: () => handleTicketEscalate(),
      enabled: ["ticket-moderation"].includes(listReference),
    },
    {
      title: "SPLIT",
      action: () => navigate(`/invoice-registry/${bookingId}/split-ticket`),
      enabled: ["refund-requests", "reissue-requests", "all-tickets"].includes(
        listReference,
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
