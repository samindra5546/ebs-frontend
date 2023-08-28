import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import html2pdf from "html2pdf.js";
import { toFormData } from "multipart-object";
import { useEffect, useRef, useState } from "react";
import { Modal, Nav, Tab } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../../../../helper/axiosInterceptor";
import ReissueInvoice from "../../../../../Pages/Reports/ReissueInvoice";
import CustomLoading from "../../../../SharedLayouts/CustomLoading";
import { notifySuccess } from "../../../../SharedLayouts/Toaster";
import EmailConfigurations from "./EmailConfigurations";

const SendInvoiceEmail = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId,
  bookingId = null,
}) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const printRef = useRef();

  const {
    data: { data: bookingInvoiceData = {} } = {},
    isLoading: bookingInvoiceLoading,
  } = useQuery(
    [`/api/AllTicket/GetReissueInvoiceInfoForReport/${bookingInvoiceId}`],
    {
      enabled: !!bookingInvoiceId,
    }
  );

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
    resolver: yupResolver(validationSchema),
  });

  const {
    data: { data: emailConfigs = {} } = {},
    isLoading: emailConfigsLoading,
  } = useQuery([`/api/AllTicket/GetEmailReceiverInforForETicket/${bookingId}`]);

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
      globalAxiosInstance.post("/api/Email/SendEmail", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    {
      onSuccess: ({ data }) => {
        handleClose();
        notifySuccess(data?.message);
      },
      onError: ({ response }) => {
        console.log(response);
      },
      onSettled: () => setIsMailSending(false),
    }
  );

  const exportPdfToBase64 = async () => {
    const element = printRef?.current;
    const pdfOptions = {
      margin: [20, 0],
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 1, letterRendering: true },
      jsPDF: {
        unit: "pt",
        format: "a4",
        orientation: "portrait",
      },
      pagebreak: {
        avoid: ".break-avoid",
      },
    };

    // New Promise-based usage:
    const pdf = await html2pdf()
      .set(pdfOptions)
      .from(element)
      .outputPdf("datauristring");

    return pdf.replace(/^data:application\/pdf;base64,/, "");
  };

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data["base64Data"] = await exportPdfToBase64();
    data["to"] = data?.to?.map((e) => e?.value);
    data["cc"] = data?.cc?.map((e) => e?.value);
    data[
      "base64FileName"
    ] = `Invoice for Booking ${bookingInvoiceData?.bookingCode}`;

    emailEticketMutation(
      toFormData(data, {
        separator: "bracket",
      })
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

          {emailConfigsLoading || bookingInvoiceLoading ? (
            <CustomLoading />
          ) : (
            <Tab.Content className="pt-4">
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
                  <ReissueInvoice
                    ref={printRef}
                    invoiceData={bookingInvoiceData}
                  />
                </div>
              </Tab.Pane>
            </Tab.Content>
          )}
        </Tab.Container>
      </Modal.Body>
    </Modal>
  );
};

export default SendInvoiceEmail;
