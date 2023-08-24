import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Modal, Nav, Tab } from "react-bootstrap";
import globalAxiosInstance from "../../../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../../../helper/validationMessageHandler";
import TicketInvoice from "../../../../../Pages/Reports/TicketInvoice";
import { notifySuccess } from "../../../../SharedLayouts/Toaster";
import EmailConfigurations from "./EmailConfigurations";

const SendInvoiceEmail = ({
  open = false,
  handleClose = console.log,
  invoiceData,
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

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body className="m-0 p-0 custom-tab-1 modal-ticket-container-body">
        <Tab.Container defaultActiveKey={""}>
          <Nav as="ul" className="nav-tabs">
            <Nav.Item as="li">
              <Nav.Link eventKey={""}>
                <i className="material-icons">mail</i>
                Email Configuration
              </Nav.Link>
            </Nav.Item>
            <Nav.Item as="li">
              <Nav.Link eventKey={"ticket"}>
                <i className="material-icons">confirmation_number</i>
                Invoice Preview
              </Nav.Link>
            </Nav.Item>
          </Nav>
          <Tab.Content className="pt-4">
            <Tab.Pane eventKey={""}>
              <EmailConfigurations printRef={printRef} />
            </Tab.Pane>
            <Tab.Pane eventKey={"ticket"}>
              <div className="d-flex justify-content-center modal-eticket-container">
                <TicketInvoice ref={printRef} invoiceData={invoiceData} />
              </div>
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
      </Modal.Body>
    </Modal>
  );
};

export default SendInvoiceEmail;
