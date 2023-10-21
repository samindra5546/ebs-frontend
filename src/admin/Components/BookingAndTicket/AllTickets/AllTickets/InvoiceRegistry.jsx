import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { convertHyphenatedToTitleCase } from "../../../../../utils/helperUtils";
import PageTitle from "../../../SharedLayouts/PageTitle";
import InvoiceRegistryTable from "./InvoiceRegistryTable";
import InvoiceTicketHistory from "./InvoiceTicketHistory";
import DownloadBookingDetails from "./Popups/DownloadBookingDetails";
import DownloadETicket from "./Popups/DownloadETicket";
import EditETicket from "./Popups/EditETicket";
import GenerateInvoice from "./Popups/GenerateInvoice";
import SendETicketEmail from "./Popups/SendETicketEmail";

const InvoiceRegistry = () => {
  const navigate = useNavigate();
  const [modalShow, setModalShow] = useState(false);
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [bookingDetailsPreview, setBookingDetailsPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const listReference = searchParams.get("ref") || "";

  const dynamicActiveMenu = convertHyphenatedToTitleCase(listReference);

  const {
    data: { data: allInvoices = [] } = {},
    refetch: refetchAllInvoices,
    isLoading: allInvoicesLoading,
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

  return (
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || "All Tickets"}
        motherMenu="Bookings And Tickets"
        subMenus={["Invoice Registry"]}
        isBack={true}
      />
      <div className="col-lg-12">
        <div className="card py-3">
          <div className=" d-flex justify-content-evenly gap-2 custom-button">
            <button className="btn" onClick={() => setETicketEditModal(true)}>
              EDIT E-TICKET
            </button>
            <button
              className="btn"
              onClick={() => setETicketDownloadPreview(true)}
            >
              DOWNLOAD E-TICKET
            </button>
            <button
              className="btn"
              onClick={() => setETicketEmailPreview(true)}
            >
              MAIL E-TICKET
            </button>
            <button
              className="btn"
              onClick={() =>
                navigate(`/invoice-registry/${bookingId}/split-ticket`)
              }
            >
              SPLIT TICKET
            </button>
            <button
              className="btn"
              onClick={() => setBookingDetailsPreview(true)}
            >
              Booking Details
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            <h4 className="custom-button">
              <button className="btn" onClick={() => setModalShow(true)}>
                Generate New Invoice
              </button>
            </h4>
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                bookingId={bookingId}
                allInvoices={allInvoices}
                allInvoicesLoading={allInvoicesLoading}
              />
            </div>

            <InvoiceTicketHistory bookingId={bookingId} />
          </div>
        </div>
      </div >

      {/* Edit Confirm Modal */}
      {
        !!eTicketEditModal && (
          <EditETicket
            open={!!eTicketEditModal}
            handleClose={() => setETicketEditModal(false)}
            bookingId={bookingId}
          />
        )
      }

      {/* Download Confirm Modal */}
      {
        !!eTicketDownloadPreview && (
          <DownloadETicket
            open={!!eTicketDownloadPreview}
            handleClose={() => setETicketDownloadPreview(false)}
            bookingId={bookingId}
          />
        )
      }

      {
        !!bookingDetailsPreview && (
          <DownloadBookingDetails
            open={!!bookingDetailsPreview}
            handleClose={() => setBookingDetailsPreview(false)}
            bookingId={bookingId}
          />
        )
      }

      {/* Email Confirm Modal */}
      {
        !!eTicketEmailPreview && (
          <SendETicketEmail
            open={!!eTicketEmailPreview}
            handleClose={() => setETicketEmailPreview(false)}
            bookingId={bookingId}
          />
        )
      }

      {
        !!modalShow && (
          <GenerateInvoice
            modalShow={modalShow}
            setModalShow={setModalShow}
            refetchAllInvoices={refetchAllInvoices}
          />
        )
      }

    </>
  );
};

export default InvoiceRegistry;
