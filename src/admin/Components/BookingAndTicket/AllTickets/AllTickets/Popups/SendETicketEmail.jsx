import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toFormData } from "multipart-object";
import { useEffect, useRef, useState } from "react";
import { Modal, Nav, Tab } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../../../../helper/axiosInterceptor";
import { exportPdfToBase64Async } from "../../../../../../utils/exportPdfUtils";
import mutationToaster from "../../../../../../utils/mutationToaster";
import TicketCopy from "../../../../Common/ReportTemplates/Tickets/TicketCopy";
import CustomLoading from "../../../../SharedLayouts/CustomLoading";
import EmailConfigurations from "./EmailConfigurations";

const SendETicketEmail = ({
  open = false,
  handleClose = console.log,
  bookingId = "",
}) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const printRef = useRef();

  // validation schema
  const validationSchema = yup
    .object({
      to: yup.array().min(1, "Select at least one option"),
      cc: yup.array().notRequired(),
      subject: yup.string().trim().required("Subject is required"),
      body: yup.string().trim().required("Message is required"),
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
  });

  const {
    data: { data: emailConfigs = {} } = {},
    isLoading: emailConfigsLoading,
  } = useQuery([`/api/AllTicket/GetEmailReceiverInforForETicket/${bookingId}`]);

  const { data: { data: ticketData = {} } = {}, isLoading: ticketDataLoading } =
    useQuery([`/api/AllTicket/GetETicketReportInformation/${bookingId}`], {
      cacheTime: 0,
    });

  useEffect(() => {
    if (emailConfigs) {
      reset({
        to: emailConfigs?.to?.map((mail) => ({ value: mail, label: mail })),
        cc: emailConfigs?.cc?.map((mail) => ({ value: mail, label: mail })),
        subject: emailConfigs?.subject,
        body: emailConfigs?.htmlBody,
      });
    }
  }, [emailConfigs]);

  const { mutate: emailEticketMutation } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.post("/api/Email/SendEmail", payload, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }),
      ),
    {
      onSuccess: () => {
        handleClose();
      },
      onSettled: () => setIsMailSending(false),
    },
  );

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data["base64Data"] = await exportPdfToBase64Async(printRef);
    data["to"] = data?.to?.map((e) => e?.value);
    data["cc"] = data?.cc?.map((e) => e?.value);
    data["base64FileName"] = `E-Ticket of Booking ID ${ticketData?.bookingId}`;

    emailEticketMutation(
      toFormData(data, {
        separator: "bracket",
      }),
    );
  };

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
        {emailConfigsLoading || ticketDataLoading ? (
          <CustomLoading />
        ) : (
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
                  E-Ticket Preview
                </Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content>
              <Tab.Pane eventKey={""}>
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleEmailSend)}
                >
                  <EmailConfigurations
                    reset={reset}
                    control={control}
                    isLoading={isMailSending}
                  />
                </form>
              </Tab.Pane>
              <Tab.Pane eventKey={"ticket"}>
                <div className="d-flex justify-content-center modal-eticket-container">
                  <TicketCopy ref={printRef} ticketData={ticketData} />
                </div>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default SendETicketEmail;
