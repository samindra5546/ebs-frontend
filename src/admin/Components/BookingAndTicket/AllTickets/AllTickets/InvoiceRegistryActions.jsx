import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
      enabled: ["ticket-moderation", "escalated-tickets"].includes(
        listReference,
      ),
    },
    {
      title: "ESCALATE",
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
            {activatedTicketActionButtons?.map((button, idx) => {
              return (
                <button key={idx} className="btn" onClick={button.action}>
                  {button.title} E-TICKET
                </button>
              );
            })}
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
