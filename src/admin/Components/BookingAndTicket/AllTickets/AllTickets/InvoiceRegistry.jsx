import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import { useNavigate, useParams } from "react-router-dom";
import PageTitle from "../../../SharedLayouts/PageTitle";
import InvoiceRegistryTable from "./InvoiceRegistryTable";
import DownloadETicket from "./Popups/DownloadETicket";
import EditETicket from "./Popups/EditETicket";
import GenerateInvoice from "./Popups/GenerateInvoice";
import SendETicketEmail from "./Popups/SendETicketEmail";
import TicketDetails from "./TicketDetails";

const InvoiceRegistry = () => {
  const navigate = useNavigate();
  const [modalShow, setModalShow] = useState(false);
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const { bookingId } = useParams();

  const {
    data: { data: bookingTicketReport = {} } = {},
    refetch: refetchBookingTicketReport,
  } = useQuery([`/api/AllTicket/GetETicketReportInformation/${bookingId}`]);

  const {
    data: { data: passengerInfo = [] } = {},
    refetch: refetchPassengerInfo,
  } = useQuery([`/api/AllTicket/GetPassengerInfoETicket/${bookingId}`]);

  const {
    data: { data: allInvoices = [] } = {},
    refetch: refetchAllInvoices,
    isLoading: allInvoicesLoading,
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

  const refetchAllPassengers = () => {
    refetchBookingTicketReport();
    refetchPassengerInfo();
  };

  return (
    <>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
        subMenus={["Invoice Registry"]}
        isBack={true}
      />
      <div className="col-lg-12">
        <div className="card py-3">
          <div className=" d-flex justify-content-evenly gap-2 custom-button">
            <button
              className="btn"
              onClick={() => setETicketEditModal(true)}
              disabled={!passengerInfo?.length}
            >
              EDIT E-TICKET
            </button>
            <button
              className="btn"
              disabled={!bookingTicketReport}
              onClick={() => setETicketDownloadPreview(true)}
            >
              DOWNLOAD E-TICKET
            </button>
            <button
              className="btn"
              disabled={!bookingTicketReport}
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

            <Tabs
              defaultActiveKey="currentTicket"
              id="uncontrolled-tab-example"
              className="mb-3 custom-tab"
            >
              <Tab eventKey="ticket1" title="Ticket 1">
                Tab content for Ticket 1
              </Tab>
              <Tab eventKey="ticket2" title="Ticket 2">
                Tab content for Ticket 2
              </Tab>
              <Tab eventKey="currentTicket" title="Current Ticket">
                <TicketDetails />
              </Tab>
            </Tabs>
            {/* 
          <div className="border border-primary border-4">
            <p className="text-center my-5">
              <Link to={"/ticket-details"}>TICKET DETAILS</Link>
            </p>
          </div> */}
          </div>
        </div>
      </div>

      {/* Edit Confirm Modal */}
      {!!eTicketEditModal && (
        <EditETicket
          open={!!eTicketEditModal}
          handleClose={() => setETicketEditModal(false)}
          passengerInfo={passengerInfo}
          refetchAllPassengers={refetchAllPassengers}
        />
      )}

      {/* Download Confirm Modal */}
      {!!eTicketDownloadPreview && (
        <DownloadETicket
          open={!!eTicketDownloadPreview}
          handleClose={() => setETicketDownloadPreview(false)}
          ticketData={bookingTicketReport}
        />
      )}

      {/* Email Confirm Modal */}
      {!!eTicketEmailPreview && (
        <SendETicketEmail
          open={!!eTicketEmailPreview}
          handleClose={() => setETicketEmailPreview(false)}
          ticketData={bookingTicketReport}
          bookingId={bookingId}
        />
      )}

      {!!modalShow && (
        <GenerateInvoice
          modalShow={modalShow}
          setModalShow={setModalShow}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </>
  );
};

export default InvoiceRegistry;
