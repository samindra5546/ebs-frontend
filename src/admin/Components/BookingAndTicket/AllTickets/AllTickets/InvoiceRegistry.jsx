import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { useState } from "react";
import { Modal, Table } from "react-bootstrap";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import { useForm } from "react-hook-form";
import { AiFillMail, AiFillPrinter } from "react-icons/ai";
import { useNavigate, useParams } from "react-router-dom";
import useUrlPagination from "../../../../../hooks/useUrlPagination";
import PageTitle from "../../../SharedLayouts/PageTitle";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../../../SharedLayouts/Toaster";
import ReIssueInvoice from "../../Invoices/ReIssueInvoice";
import RefundInvoice from "../../Invoices/RefundInvoice";
import DownloadETicket from "./Popups/DownloadETicket";
import DownloadInvoice from "./Popups/DownloadInvoice";
import EditETicket from "./Popups/EditETicket";
import SendETicketEmail from "./Popups/SendETicketEmail";
import SendInvoiceEmail from "./Popups/SendInvoiceEmail";
import TicketDetails from "./TicketDetails";
import CustomInvoice from "../../Invoices/CustomInvoice";

const allInvoices = {
  data: {
    data: [
      {
        id: 1,
        generatedOn: "2021-09-01T22:00:00",
        generatedBy: "Sayem",
        invoiceNumber: "FT1234",
        costComponent: "Ticket Issue",
        remarks: "N/A",
        invoiceAmount: "25,500",
        paymentStatus: "Paid",
        paidOn: "2021-09-01T13:00:00",
        trxId: "9F34K43B98",
        pgw: "Brac",
      },
      {
        id: 2,
        generatedOn: "2021-09-01T20:00:00",
        generatedBy: "Sayem",
        invoiceNumber: "FT1234",
        costComponent: "Ticket Issue",
        remarks: "N/A",
        invoiceAmount: "25,500",
        paymentStatus: "Paid",
        paidOn: "2021-09-01T21:00:00",
        trxId: "9F34K43B98",
        pgw: "Brac",
      },
    ],
  },
};

const InvoiceRegistry = ({ allInvoicesLoading }) => {
  const { size } = useUrlPagination();
  const navigate = useNavigate();
  const [modalShow, setModalShow] = useState(false);
  const [invoiceType, setInvoiceType] = useState(null);
  const [eTicketDownloadPreview, setETicketDownloadPreview] = useState(false);
  const [eTicketEmailPreview, setETicketEmailPreview] = useState(false);
  const [eTicketEditModal, setETicketEditModal] = useState(false);
  const [invoiceForDownload, setInvoiceForDownload] = useState(null);
  const [invoiceForEmail, setInvoiceForEmail] = useState(null);
  const { bookingId } = useParams();

  const { data: { data: bookingTicketReport = {} } = {} } = useQuery([
    `/api/AllTicket/GetETicketReportInformation/${bookingId}`,
  ]);

  const { data: { data: passengerInfo = [] } = {} } = useQuery([
    `/api/AllTicket/GetPassengerInfoETicket/${bookingId}`,
  ]);

  const { data: { data: reIssueInvoice = {} } = {} } = useQuery(
    [`/api/AllTicket/GetInvoiceInfoForReissue/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (err) => {
        notifyError(err?.response?.data?.message);
      },
    }
  );
  const { data: { data: refundInvoice = {} } = {} } = useQuery(
    [`/api/AllTicket/GetInvoiceInfoForCancel/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (err) => {
        notifyError(err?.response?.data?.message);
      },
    }
  );

  const onSubmit = (data) => {
    setInvoiceType(parseInt(data.invoiceType));
  };

  const { register, handleSubmit, reset } = useForm();
  return (
    <>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
        subMenus={["Invoice Registry"]}
        isBack={true}
      />
      <Modal
        show={modalShow}
        onHide={() => {
          setModalShow(false);
          setInvoiceType(null);
          reset();
        }}
        size="xl"
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title id="contained-modal-title-vcenter">
            Generate New Invoice
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ minHeight: "450px" }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row">
              <div className="col-lg-8">
                <div className="form-group row">
                  <label
                    className="col-lg-3 col-form-label"
                    htmlFor="val-invoiceType"
                  >
                    Invoice Type:
                  </label>
                  <div className="col-lg-4">
                    <select
                      className="form-select"
                      id="val-invoiceType"
                      name="val-invoiceType"
                      {...register("invoiceType")}
                    >
                      <option value={1}>Re-issue</option>
                      <option value={2}>Refund Invoice</option>
                      <option value={3}>Custom Invoice</option>
                    </select>
                  </div>
                  <div className="col-lg-4">
                    <button type="submit" className="btn btn-primary">
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
          {invoiceType === 1 && (
            <ReIssueInvoice data={reIssueInvoice} setModalShow={setModalShow} />
          )}
          {invoiceType === 2 && (
            <RefundInvoice data={refundInvoice} setModalShow={setModalShow} />
          )}
          {invoiceType === 3 && (
            <CustomInvoice data={refundInvoice} setModalShow={setModalShow} />
          )}
        </Modal.Body>
      </Modal>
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
            <button className="btn" onClick={() => navigate("/split-ticket")}>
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
            <div>
              <Table
                responsive
                className="primary-table-bordered table-bordered my-4 custom-table"
              >
                <thead className="thead-primary">
                  <tr>
                    <th scope="col">
                      Generated <br /> on
                    </th>
                    <th scope="col">
                      Generated <br /> by
                    </th>
                    <th scope="col">
                      Invoice <br /> Number
                    </th>
                    <th scope="col">
                      Cost <br /> Component
                    </th>
                    <th scope="col">Remarks</th>
                    <th scope="col">
                      Invoice <br /> Amount <br /> (BDT)
                    </th>
                    <th scope="col">
                      Payment <br /> Status
                    </th>
                    <th scope="col">
                      Paid <br /> on
                    </th>
                    <th scope="col">
                      Trx <br /> ID
                    </th>
                    <th scope="col">PGW</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>

                {allInvoicesLoading ? (
                  <TableLoaderSkeleton rowCount={size} />
                ) : (
                  <tbody>
                    {!allInvoices?.data?.data?.length ? (
                      <TableEmptyMessage />
                    ) : (
                      allInvoices?.data?.data?.map((item, i) => {
                        const {
                          generatedOn,
                          generatedBy,
                          invoiceNumber,
                          costComponent,
                          remarks,
                          invoiceAmount,
                          paymentStatus,
                          paidOn,
                          trxId,
                          pgw,
                        } = item;
                        return (
                          <tr key={i}>
                            <td>
                              {" "}
                              {moment(generatedOn).format("YYYY-MM-DD")} <br />
                              {moment(generatedOn).format(" HH:mm")}
                            </td>
                            <td>{generatedBy}</td>
                            <td>{invoiceNumber}</td>
                            <td>{costComponent}</td>
                            <td>{remarks}</td>
                            <td>{invoiceAmount}</td>
                            <td>{paymentStatus}</td>
                            <td>
                              {moment(paidOn).format("YYYY-MM-DD")} <br />
                              {moment(paidOn).format(" HH:mm")}
                            </td>
                            <td>{trxId}</td>
                            <td>{pgw}</td>
                            <td className="d-flex align-items-center justify-content-evenly p-0 m-0">
                              <button
                                className="btn p-0"
                                title="Print Invoice"
                                onClick={() => setInvoiceForDownload(item)}
                              >
                                <AiFillPrinter className="cusotom-icon" />
                              </button>
                              <button
                                className="btn p-0"
                                title="Mail Invoice"
                                onClick={() => setInvoiceForEmail(item)}
                              >
                                <AiFillMail className="cusotom-icon" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                )}
              </Table>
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

      {/* Download Invoice Confirm Modal */}
      {!!invoiceForDownload && (
        <DownloadInvoice
          open={!!invoiceForDownload}
          handleClose={() => setInvoiceForDownload(null)}
          invoiceData={invoiceForDownload}
        />
      )}

      {/* Email Invoice Confirm Modal */}
      {!!invoiceForEmail && (
        <SendInvoiceEmail
          open={!!invoiceForEmail}
          handleClose={() => setInvoiceForEmail(null)}
          invoiceData={invoiceForEmail}
        />
      )}
    </>
  );
};

export default InvoiceRegistry;
